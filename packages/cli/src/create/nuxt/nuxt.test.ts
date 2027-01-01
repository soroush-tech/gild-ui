// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { devDependencies } from '../../../package.json'
import { MARKER, VUE_MARKER } from '#src/templates/templates'
import type { StarterFacts } from '../starters'
import { nuxtStarter } from './nuxt'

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
const FIXTURE = '../../../type-tests/create-nuxt'

const createFiles = (facts: Partial<StarterFacts> = {}) =>
  new Map(nuxtStarter.createFiles({ ...FACTS, ...facts }).map((file) => [file.path, file.content]))

describe('the Nuxt starter', () => {
  it('writes a Vue app rendered on a server, and offers the libraries', () => {
    expect(nuxtStarter.ui).toBe('vue')
    expect(nuxtStarter.renderings).toEqual(['ssr'])
    expect(nuxtStarter.hasLibraries).toBe(true)
  })

  // `pnpm test:types` typechecks their TypeScript files; the smoke test runs vue-tsc on a whole
  // app. After a template change, update them with `vitest run -u`.
  it.each([
    [FIXTURE, {}],
    [`${FIXTURE}-libraries`, { libraries: ['tanstack-query', 'msw', 'pinia', 'vee-validate'] }],
  ] as const)('writes the TypeScript app %s holds', async (fixture, facts) => {
    for (const [path, content] of createFiles(facts)) {
      // The repository ignores .env files, so a fixture holds none.
      if (path === '.env') continue
      await expect(content).toMatchFileSnapshot(`${fixture}/${path}`)
    }
  })

  it('writes the files of every app in app/, and those of the sample data', () => {
    expect([...createFiles({ hasSampleData: false }).keys()].sort()).toEqual([
      '.gitignore',
      'README.md',
      'app/app.vue',
      'app/components/Counter.vue',
      'app/components/Header.vue',
      'app/components/Home.test.ts',
      'app/components/Home.vue',
      'app/components/RouterLink.vue',
      'app/components/SchemeSwitch.vue',
      'app/error.vue',
      'app/pages/about.vue',
      'app/pages/index.vue',
      'app/plugins/gild.ts',
      'app/theme/Providers.vue',
      'app/theme/plugins.ts',
      'app/theme/setup.ts',
      'app/theme/themes.ts',
      'nuxt.config.ts',
      'package.json',
      'tsconfig.json',
      'vitest.config.ts',
    ])
    const items = [...createFiles().keys()].filter((path) => /items|StatusChip/.test(path))
    expect(items.sort()).toEqual([
      'app/components/StatusChip.vue',
      'app/data/items.ts',
      'app/pages/items/[id].vue',
      'app/pages/items/index.vue',
    ])
  })

  it("sets Gild UI's module up, its setup giving the engine the theme cookies", () => {
    const files = createFiles({ scheme: 'dark' })
    const config = files.get('nuxt.config.ts')!
    expect(config).toContain("modules: ['@gild-ui/nuxt'],")
    expect(config).toContain("setup: '~/theme/setup.ts',")
    expect(config).toContain("themeScript: { names: ['light', 'dark'], defaultTheme: 'dark' },")
    expect(config).not.toContain('msw')
    const setup = files.get('app/theme/setup.ts')!
    expect(setup).toContain("import { configure } from '@gild-ui/vue/engine'")
    expect(setup).toContain("import { themeCookie } from '@gild-ui/nuxt/cookie'")
    expect(setup).toContain('configure({ serverTheme: themes.dark, plugins: [themeCookie()] })')
    expect(files.get('app/theme/Providers.vue')!.startsWith(VUE_MARKER)).toBe(true)
    expect(files.get('app/theme/Providers.vue')).toContain('default-theme="dark"')
    const plugin = files.get('app/plugins/gild.ts')!
    expect(plugin.startsWith(MARKER)).toBe(true)
    expect(plugin).toContain("import { installPlugins } from '../theme/plugins'")
    expect(plugin).toContain('installPlugins(nuxtApp.vueApp)')
    expect(files.get('app/app.vue')).toContain("import Providers from './theme/Providers.vue'")
    const js = createFiles({ isTypeScript: false })
    expect(js.get('nuxt.config.js')).toContain("setup: '~/theme/setup.js',")
    expect(js.has('app/plugins/gild.js')).toBe(true)
    expect(js.get('app/error.vue')).toContain('<script setup>\n')
    expect(js.has('tsconfig.json')).toBe(false)
  })

  it("installs Gild UI's Vue package and Nuxt module, Nuxt, and vue-tsc on TypeScript 6", () => {
    const packageJson = JSON.parse(createFiles().get('package.json')!)
    expect(packageJson.dependencies['@gild-ui/vue']).toBe('^0.1.0')
    expect(packageJson.dependencies['@gild-ui/core']).toBe('^0.1.0')
    expect(packageJson.dependencies['@gild-ui/nuxt']).toBe('^0.1.0')
    expect(packageJson.dependencies.nuxt).toBe(devDependencies.nuxt)
    expect(packageJson.scripts).toMatchObject({
      build: 'nuxt build',
      start: 'node .output/server/index.mjs',
      typecheck: 'nuxt prepare && vue-tsc -b --noEmit',
      test: 'vitest run',
    })
    expect(packageJson.devDependencies.typescript).toMatch(/^\^6\./)
    const js = JSON.parse(createFiles({ isTypeScript: false }).get('package.json')!)
    expect(js.scripts.typecheck).toBeUndefined()
  })

  it('reads the items as the page renders, and an id with no item is the 404 page', () => {
    const item = createFiles().get('app/pages/items/[id].vue')!
    expect(item).toContain(
      "throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })"
    )
    expect(item).not.toContain('useQuery')
    const withQuery = createFiles({ libraries: ['tanstack-query'] })
    expect(withQuery.get('app/pages/items/[id].vue')).toContain('initialData: found')
    expect(withQuery.get('app/pages/items/index.vue')).toContain('queryFn: fetchItems')
    expect(withQuery.get('app/theme/plugins.ts')).toContain(
      "import { getQueryClient } from '../data/queryClient'"
    )
  })

  it('starts the mock API in the browser before the app renders, and adds a validated form', () => {
    const files = createFiles({ libraries: ['msw', 'vee-validate', 'pinia'] })
    expect(files.get('app/plugins/msw.client.ts')).toContain('await startMocks()')
    expect(JSON.parse(files.get('package.json')!).scripts).toMatchObject({
      dev: 'msw init public --no-save && nuxt dev',
      build: 'msw init public --no-save && nuxt build',
    })
    expect(files.get('.env')).toContain('VITE_MSW=true')
    expect(files.get('vitest.config.ts')).toContain("setupFiles: ['./app/mocks/setupTests.ts']")
    expect(files.get('app/pages/form.vue')).toContain('await sendMessage(values)')
    expect(files.get('app/components/Header.vue')).toContain('<RouterLink to="/form"')
    expect(files.get('app/components/Counter.vue')).toContain('counter.increment()')
    expect(files.get('app/theme/plugins.ts')).toContain('app.use(createPinia())')
  })
})
