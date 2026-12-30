// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { devDependencies } from '../../../package.json'
import { MARKER, VUE_MARKER } from '#src/templates/templates'
import type { StarterFacts } from '../starters'
import { vikeVueStarter } from './vikeVue'

const FACTS: StarterFacts = {
  name: 'myApp',
  packageName: 'my-app',
  title: 'My App',
  isTypeScript: true,
  rendering: 'isomorphic',
  libraries: [],
  scheme: 'light',
  hasSampleData: true,
  version: '0.1.0',
}
const FIXTURE = '../../../type-tests/create-vike-vue'

const createFiles = (facts: Partial<StarterFacts> = {}) =>
  new Map(
    vikeVueStarter.createFiles({ ...FACTS, ...facts }).map((file) => [file.path, file.content])
  )

describe('the Vike + Vue starter', () => {
  it('writes a Vue app, prerendered or rendered on a server, and offers the libraries', () => {
    expect(vikeVueStarter.ui).toBe('vue')
    expect(vikeVueStarter.renderings).toEqual(['isomorphic', 'ssr'])
    expect(vikeVueStarter.hasLibraries).toBe(true)
  })

  // `pnpm test:types` typechecks their TypeScript files; the smoke test runs vue-tsc on a whole
  // app. After a template change, update them with `vitest run -u`.
  it.each([
    [FIXTURE, {}],
    [`${FIXTURE}-ssr`, { rendering: 'ssr' }],
    [`${FIXTURE}-libraries`, { libraries: ['tanstack-query', 'msw', 'pinia', 'vee-validate'] }],
  ] as const)('writes the TypeScript app %s holds', async (fixture, facts) => {
    for (const [path, content] of createFiles(facts)) {
      // The repository ignores .env files, so a fixture holds none.
      if (path === '.env') continue
      await expect(content).toMatchFileSnapshot(`${fixture}/${path}`)
    }
  })

  it('writes the files of every app, and those of the sample data', () => {
    expect([...createFiles({ hasSampleData: false }).keys()].sort()).toEqual([
      '.gitignore',
      'README.md',
      'package.json',
      'src/components/Header.vue',
      'src/components/SchemeSwitch.vue',
      'src/pages/+Layout.vue',
      'src/pages/+config.ts',
      'src/pages/+headHtmlEnd.ts',
      'src/pages/+onCreateApp.ts',
      'src/pages/+onCreateGlobalContext.ts',
      'src/pages/_error/+Page.vue',
      'src/pages/about/+Page.vue',
      'src/pages/index/+Page.vue',
      'src/pages/index/Counter.vue',
      'src/pages/index/Page.test.ts',
      'src/theme/Providers.vue',
      'src/theme/plugins.ts',
      'src/theme/setup.ts',
      'src/theme/themes.ts',
      'tsconfig.json',
      'vite.config.ts',
      'vitest.config.ts',
    ])
    const items = [...createFiles({ rendering: 'ssr' }).keys()].filter((path) => /items/.test(path))
    // A server renders any item asked for: it has no list of them to prerender.
    expect(items.sort()).toEqual([
      'src/data/items.ts',
      'src/pages/items/+Page.vue',
      'src/pages/items/+data.ts',
      'src/pages/items/@id/+Page.vue',
      'src/pages/items/@id/+data.ts',
      'src/pages/items/StatusChip.vue',
    ])
  })

  it("writes the Vue package's theme files, the providers a component of the layout", () => {
    const files = createFiles({ scheme: 'dark' })
    expect(files.get('src/theme/themes.ts')).toContain(
      "import type { ThemeComponents } from '@gild-ui/vue'"
    )
    expect(files.get('src/theme/setup.ts')).toContain(
      "import { configure } from '@gild-ui/vue/engine'"
    )
    expect(files.get('src/theme/setup.ts')).toContain('configure({ serverTheme: themes.dark })')
    const providers = files.get('src/theme/Providers.vue')!
    expect(providers.startsWith(VUE_MARKER)).toBe(true)
    expect(providers).toContain('<script setup lang="ts">')
    expect(providers).toContain('<ThemeProvider :themes="themes" default-theme="dark">')
    expect(files.get('src/theme/plugins.ts')!.startsWith(MARKER)).toBe(true)
    expect(files.get('src/pages/+Layout.vue')).toContain(
      "import Providers from '../theme/Providers.vue'"
    )
    expect(files.get('src/pages/+headHtmlEnd.ts')).toContain("defaultTheme: 'dark'")
    const js = createFiles({ isTypeScript: false })
    expect(js.get('src/theme/Providers.vue')).toContain('<script setup>\n')
    expect(js.get('src/pages/+Layout.vue')).toContain('<script setup>\n')
    expect(js.has('src/theme/plugins.js')).toBe(true)
    expect(js.has('tsconfig.json')).toBe(false)
  })

  it("installs Gild UI's Vue package, vike-vue, and vue-tsc on TypeScript 6", () => {
    const packageJson = JSON.parse(createFiles().get('package.json')!)
    expect(packageJson.dependencies['@gild-ui/vue']).toBe('^0.1.0')
    expect(packageJson.dependencies['@gild-ui/core']).toBe('^0.1.0')
    expect(packageJson.dependencies['@gild-ui/react']).toBeUndefined()
    expect(packageJson.dependencies['vike-vue']).toBe(`^${devDependencies['vike-vue'].slice(1)}`)
    expect(packageJson.scripts.typecheck).toBe('vue-tsc --noEmit')
    expect(packageJson.devDependencies.typescript).toMatch(/^\^6\./)
    expect(packageJson.devDependencies['@vue/test-utils']).toBe(devDependencies['@vue/test-utils'])
    const js = JSON.parse(createFiles({ isTypeScript: false }).get('package.json')!)
    expect(js.scripts.typecheck).toBeUndefined()
    expect(js.devDependencies.typescript).toBeUndefined()
  })

  it('renders each page on its own server, on each request, when SSR', () => {
    const files = createFiles({ rendering: 'ssr' })
    expect(files.get('src/pages/+config.ts')).toContain('  server: true,')
    expect(files.get('src/pages/+config.ts')).not.toContain('prerender')
    expect(JSON.parse(files.get('package.json')!).scripts.start).toBe('node dist/server/index.mjs')
    expect(JSON.parse(createFiles().get('package.json')!).scripts).not.toHaveProperty('start')
  })

  it('installs the plugin of each library on each Vue app, and the Vue binding of TanStack Query', () => {
    const files = createFiles({ libraries: ['tanstack-query', 'pinia'] })
    const plugins = files.get('src/theme/plugins.ts')!
    expect(plugins).toContain("import { VueQueryPlugin } from '@tanstack/vue-query'")
    expect(plugins).toContain("import { getQueryClient } from '../data/queryClient'")
    expect(plugins).toContain(
      '  app.use(VueQueryPlugin, { queryClient: getQueryClient() })\n  app.use(createPinia())\n  return app'
    )
    const packageJson = JSON.parse(files.get('package.json')!)
    expect(packageJson.dependencies['@tanstack/vue-query']).toBe(
      devDependencies['@tanstack/vue-query']
    )
    expect(packageJson.dependencies['@tanstack/react-query']).toBeUndefined()
    expect(packageJson.dependencies.pinia).toBe(devDependencies.pinia)
    expect(files.get('src/pages/index/Counter.vue')).toContain('counter.increment()')
    expect(createFiles().get('src/theme/plugins.ts')).toContain(
      'export function installPlugins(app: App): App {\n  return app\n}'
    )
  })

  it('starts the mock API before the first page, and adds a validated form', () => {
    const files = createFiles({ libraries: ['msw', 'vee-validate'] })
    expect(files.get('src/pages/+onBeforeRenderClient.ts')).toContain('await mocks')
    expect(files.get('vite.config.ts')).toContain("msw({ mode: 'worker-only' })")
    expect(files.get('.env')).toContain('VITE_MSW=true')
    expect(files.get('src/pages/form/+Page.vue')).toContain('await sendMessage(values)')
    expect(files.get('src/components/Header.vue')).toContain('<Link href="/form"')
    expect(files.get('src/pages/index/Page.test.ts')).toContain('Hello from the mock API')
    expect(JSON.parse(files.get('package.json')!).dependencies['vee-validate']).toBe(
      devDependencies['vee-validate']
    )
    const form = createFiles({ libraries: ['vee-validate'] }).get('src/pages/form/+Page.vue')!
    expect(form).toContain('the form was valid.')
    expect(form).not.toContain('sendMessage')
  })
})
