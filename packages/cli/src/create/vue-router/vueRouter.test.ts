// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { devDependencies } from '../../../package.json'
import type { StarterFacts } from '../starters'
import { vueRouterStarter } from './vueRouter'

const FACTS: StarterFacts = {
  name: 'myApp',
  packageName: 'my-app',
  title: 'My App',
  isTypeScript: true,
  rendering: 'spa',
  libraries: [],
  scheme: 'light',
  hasSampleData: true,
  version: '0.1.0',
}
const FIXTURE = '../../../type-tests/create-vue-router'

const createFiles = (facts: Partial<StarterFacts> = {}) =>
  new Map(
    vueRouterStarter.createFiles({ ...FACTS, ...facts }).map((file) => [file.path, file.content])
  )

describe('the Vue Router starter', () => {
  it('writes a single-page Vue app, and offers the libraries', () => {
    expect(vueRouterStarter.ui).toBe('vue')
    expect(vueRouterStarter.renderings).toEqual(['spa'])
    expect(vueRouterStarter.hasLibraries).toBe(true)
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

  it('mounts the app with its plugins and the router, the setup module imported first', () => {
    const files = createFiles({ hasSampleData: false })
    expect(files.get('src/main.ts')).toMatch(/^\/\/ The engine is configured first/)
    expect(files.get('src/main.ts')).toContain(
      "installPlugins(createApp(App)).use(router).mount('#app')"
    )
    expect(files.get('index.html')).toContain('<div id="app"></div>')
    expect(files.get('src/router.ts')).not.toContain('items')
    expect(files.get('src/router.ts')).toContain("{ path: '/:path(.*)*', component: NotFound }")
    expect([...files.keys()].filter((path) => path.includes('items'))).toEqual([])
    const packageJson = JSON.parse(files.get('package.json')!)
    expect(packageJson.dependencies['vue-router']).toBe(devDependencies['vue-router'])
    expect(packageJson.scripts).not.toHaveProperty('start')
  })

  it('reads the sample items through the query, or from the items themselves', () => {
    const query = createFiles({ libraries: ['tanstack-query'] })
    expect(query.get('src/pages/items/Page.vue')).toContain('queryFn: fetchItems')
    expect(query.get('src/pages/item/Page.vue')).toContain('<NotFound v-if="isError" />')
    const own = createFiles({ isTypeScript: false })
    expect(own.get('src/pages/items/Page.vue')).toContain(
      "import { items } from '../../data/items'"
    )
    expect(own.get('src/pages/item/Page.vue')).toContain('<NotFound v-else />')
    expect(own.get('src/components/RouterLink.vue')).toContain(
      'defineProps({ to: { type: String, required: true } })'
    )
  })

  it('starts the mock API before it mounts the app, and adds a validated form', () => {
    const files = createFiles({ libraries: ['msw', 'vee-validate'] })
    expect(files.get('src/main.ts')).toContain('await startMocks()')
    expect(files.get('src/router.ts')).toContain("{ path: '/form', component: FormPage }")
    expect(files.get('src/pages/form/Page.vue')).toContain('await sendMessage(values)')
  })
})
