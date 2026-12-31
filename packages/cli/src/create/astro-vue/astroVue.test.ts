// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { devDependencies } from '../../../package.json'
import type { StarterFacts } from '../starters'
import { astroVueStarter } from './astroVue'

const FACTS: StarterFacts = {
  name: 'myApp',
  packageName: 'my-app',
  title: 'My App',
  isTypeScript: true,
  rendering: 'ssr',
  libraries: [],
  scheme: 'light',
  hasSampleData: true,
  version: '0.1.0',
}
const FIXTURE = '../../../type-tests/create-astro-vue'

const createFiles = (facts: Partial<StarterFacts> = {}) =>
  new Map(
    astroVueStarter.createFiles({ ...FACTS, ...facts }).map((file) => [file.path, file.content])
  )

describe('the Astro + Vue starter', () => {
  it('writes Astro pages of Vue parts, on a server or from the build, and offers the libraries', () => {
    expect(astroVueStarter.ui).toBe('vue')
    expect(astroVueStarter.renderings).toEqual(['ssr', 'ssg'])
    expect(astroVueStarter.hasLibraries).toBe(true)
  })

  // `pnpm test:types` typechecks their TypeScript files; the smoke test runs astro check and
  // vue-tsc on a whole app. After a template change, update them with `vitest run -u`.
  it.each([
    [`${FIXTURE}-ssr`, {}],
    [`${FIXTURE}-ssg`, { rendering: 'ssg' }],
    [`${FIXTURE}-libraries`, { libraries: ['tanstack-query', 'msw', 'pinia', 'vee-validate'] }],
  ] as const)('writes the TypeScript app %s holds', async (fixture, facts) => {
    for (const [path, content] of createFiles(facts)) {
      // The repository ignores .env files, so a fixture holds none.
      if (path === '.env') continue
      await expect(content).toMatchFileSnapshot(`${fixture}/${path}`)
    }
  })

  it('puts the styles of each page in its head, and the plugins on each Vue app', () => {
    const files = createFiles()
    expect(files.get('src/middleware.ts')).toContain('extractPageStyles(getStyleCache(), html).tag')
    expect(files.get('astro.config.mjs')).toContain("vue({ appEntrypoint: '/src/vueApp' })")
    expect(files.get('src/vueApp.ts')).toContain('installPlugins(app)')
    expect(files.get('src/components/Header.vue')).toContain('<Providers>\n    <Bar />')
    expect(files.get('src/layouts/Layout.astro')).toContain('<Header client:load />')
    const packageJson = JSON.parse(files.get('package.json')!)
    expect(packageJson.scripts.typecheck).toBe('astro check && vue-tsc --noEmit')
    expect(packageJson.scripts.start).toBe('node dist/server/entry.mjs')
    expect(packageJson.dependencies['@astrojs/vue']).toBe(devDependencies['@astrojs/vue'])
    expect(packageJson.devDependencies['@astrojs/check']).toBe(devDependencies['@astrojs/check'])
  })

  it('writes HTML only when SSG, with no island, switch or counter, and JavaScript with no checker', () => {
    const files = createFiles({ rendering: 'ssg', isTypeScript: false })
    expect(files.get('src/layouts/Layout.astro')).toContain('<Header />')
    expect(files.get('src/layouts/Layout.astro')).not.toContain('themeScript')
    expect(files.has('src/components/SchemeSwitch.vue')).toBe(false)
    expect(files.has('src/components/Counter.vue')).toBe(false)
    expect(files.get('src/pages/items/[id].astro')).toContain('export function getStaticPaths()')
    const packageJson = JSON.parse(files.get('package.json')!)
    expect(packageJson.scripts.typecheck).toBeUndefined()
    expect(packageJson.scripts.start).toBeUndefined()
    expect(packageJson.devDependencies['@astrojs/check']).toBeUndefined()
    expect(packageJson.dependencies['@astrojs/node']).toBeUndefined()
  })
})
