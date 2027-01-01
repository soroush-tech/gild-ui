// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { addInstallPlugins, planVueSpaEntry, type VueSpaApp } from './vueSpaWiring'

const MAIN =
  "import { createApp } from 'vue'\nimport App from './App.vue'\n\ncreateApp(App).mount('#app')\n"
const APP = '<template>\n  <RouterView />\n</template>\n'
const PATHS = {
  providersPath: 'src/theme/Providers.vue',
  pluginsPath: 'src/theme/plugins.ts',
  setupPath: 'src/theme/setup.ts',
}

/** A Vue app rendered in the browser, with `files` by path and content. */
function createApp(files: Record<string, string> = {}): VueSpaApp {
  const all: Record<string, string> = { 'src/main.ts': MAIN, 'src/App.vue': APP, ...files }
  return {
    files: Object.keys(all).filter((path) => all[path] !== ''),
    readFile: (path) => all[path],
    isTypeScript: true,
  }
}

describe('addInstallPlugins', () => {
  it('installs the plugins below the app kept in a name, or around the app it creates', () => {
    expect(
      addInstallPlugins(
        'import { createApp } from "vue";\nconst app = createApp(App);\napp.mount("#app");\n',
        './p'
      )
    ).toBe(
      'import { createApp } from "vue";\nimport { installPlugins } from "./p";\nconst app = createApp(App);\ninstallPlugins(app);\napp.mount("#app");\n'
    )
    expect(addInstallPlugins(MAIN, './p')).toContain("installPlugins(createApp(App)).mount('#app')")
  })

  it('leaves an entry with no createApp of a component, or two, as it is', () => {
    expect(addInstallPlugins('createApp({ render })', './p')).toBeUndefined()
    expect(addInstallPlugins('createApp(A)\ncreateApp(B)', './p')).toBeUndefined()
  })
})

describe('planVueSpaEntry', () => {
  it('imports the setup module first, installs the plugins, and wraps the root component', () => {
    const { edits, manual } = planVueSpaEntry(createApp(), PATHS)
    expect(edits.map(({ path }) => path)).toEqual(['src/main.ts', 'src/App.vue'])
    expect(edits[0].after).toMatch(/^import '\.\/theme\/setup'\nimport \{ createApp \} from 'vue'/)
    expect(edits[0].after).toContain("import { installPlugins } from './theme/plugins'")
    expect(edits[1].after).toContain("import Providers from './theme/Providers.vue'")
    expect(manual).toEqual([])
  })

  it('changes nothing once set up, and imports no setup module it did not write', () => {
    const first = planVueSpaEntry(createApp(), PATHS)
    const done = createApp(Object.fromEntries(first.edits.map(({ path, after }) => [path, after])))
    expect(planVueSpaEntry(done, PATHS)).toEqual({ edits: [], manual: [] })
    const noSetup = planVueSpaEntry(createApp(), { ...PATHS, setupPath: undefined })
    expect(noSetup.edits[0].after).not.toContain('theme/setup')
  })

  it('says when the setup module is imported below other imports', () => {
    const late = `${MAIN}import './theme/setup'\ninstallPlugins(x)\n`
    const { manual } = planVueSpaEntry(createApp({ 'src/main.ts': late }), PATHS)
    expect(manual[0]).toContain('src/main.ts imports ./theme/setup below other imports')
  })

  it('prints the lines for an entry it cannot find or edit, and a root component it cannot find or wrap', () => {
    const none = planVueSpaEntry(createApp({ 'src/main.ts': '' }), PATHS)
    expect(none.manual).toEqual([
      expect.stringContaining('init found no file that calls createApp('),
    ])
    expect(none.manual[0]).toContain("import '<path to src/theme/setup.ts>'")
    const two = planVueSpaEntry(createApp({ 'src/other.ts': MAIN }), {
      ...PATHS,
      setupPath: undefined,
    })
    expect(two.manual[0]).toContain(
      'init found more than one file that calls createApp( (src/main.ts, src/other.ts)'
    )
    expect(two.manual[0]).not.toContain('setup')

    const odd = "import { createApp } from 'vue'\ncreateApp({ render: () => null }).mount('#app')\n"
    const oddPlan = planVueSpaEntry(createApp({ 'src/main.ts': odd }), PATHS)
    expect(oddPlan.manual[0]).toContain(
      'src/main.ts is not the standard shape (one createApp(App))'
    )
    expect(oddPlan.manual[1]).toContain('init found no root component of the app')
    const noSetupOdd = planVueSpaEntry(createApp({ 'src/main.ts': odd }), {
      ...PATHS,
      setupPath: undefined,
    })
    expect(noSetupOdd.manual[0]).not.toContain('its first import')

    const missing = planVueSpaEntry(createApp({ 'src/App.vue': '' }), PATHS)
    expect(missing.manual).toEqual([expect.stringContaining('init found no root component')])
    const fromPackage = "import { createApp } from 'vue'\nimport App from 'app'\ncreateApp(App)\n"
    expect(planVueSpaEntry(createApp({ 'src/main.ts': fromPackage }), PATHS).manual).toEqual([
      expect.stringContaining('init found no root component'),
    ])
    const oddRoot = planVueSpaEntry(
      createApp({ 'src/App.vue': '<template><div /></template>\n' }),
      PATHS
    )
    expect(oddRoot.manual).toEqual([
      expect.stringContaining('src/App.vue is not the standard shape'),
    ])
  })
})
