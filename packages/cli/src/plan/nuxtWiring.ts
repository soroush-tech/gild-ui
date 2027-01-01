// A Nuxt app's wiring: Gild UI's module in its config, which runs the setup module and puts the styles
// of each page in its head, and its root component, `app.vue`, rendering inside the app's providers.
// Each file is edited in its standard shape only, and the lines to add are printed for any other.
import { NUXT_PACKAGE } from '../designSystemPackage'
import type { Scheme } from '../templates/templates'
import { wrapVueLayout } from './vikeVueWiring'

/** The Nuxt app as its plan reads it. */
export interface NuxtApp {
  /** Every file of the app's own, by its path from its root. */
  files: readonly string[]
  readFile: (path: string) => string | undefined
  isTypeScript: boolean
  scheme: Scheme
}

/** What the plan of a Nuxt app edits, and what it leaves to the developer. */
export interface NuxtWiring {
  edits: { path: string; before: string; after: string }[]
  manual: string[]
}

/** Nuxt's code folder, what `~` names: `app/` from Nuxt 4 on, the app's root in an app that has none. */
export const findNuxtBase = (files: readonly string[]): '' | 'app/' =>
  files.some((path) => path.startsWith('app/')) ? 'app/' : ''

// The line that opens the config's object, the one-line list of its modules, and its own key.
const DEFINE = /^export default defineNuxtConfig\(\{\s*$/
const MODULES = /^(\s*)modules:\s*\[(.*)\](,?)\s*$/
const OWN_KEY = /^\s*gild\s*:/m

/** The options of Gild UI's module: the setup module, from `~` (Nuxt's code folder), and the theme script. */
const createOptions = (indent: string, setup: string, scheme: Scheme) => [
  `${indent}gild: {`,
  `${indent}${indent}setup: '~/${setup}',`,
  `${indent}${indent}themeScript: { names: ['light', 'dark'], defaultTheme: '${scheme}' },`,
  `${indent}},`,
]

/**
 * The config with Gild UI's module in `modules` and its options under `gild`, or `undefined` when it
 * is not the standard shape: one `export default defineNuxtConfig({` line, no `gild` key, and
 * `modules`, when it has them, a list on one line. `setup` is the setup module's path from Nuxt's code
 * folder.
 */
export function addNuxtModule(source: string, setup: string, scheme: Scheme): string | undefined {
  const lines = source.split('\n')
  const opens = lines.flatMap((line, index) => (DEFINE.test(line) ? [index] : []))
  if (opens.length !== 1 || OWN_KEY.test(source)) return undefined
  const [open] = opens
  const indent = /^(\s+)\S/.exec(lines[open + 1] ?? '')?.[1] ?? '  '
  const listed = lines.flatMap((line, index) => (MODULES.test(line) ? [index] : []))
  const mentions = lines.filter((line) => /^\s*modules\s*:/.test(line)).length
  if (mentions !== listed.length || listed.length > 1) return undefined
  const options = createOptions(indent, setup, scheme)
  if (listed.length === 0) {
    lines.splice(open + 1, 0, `${indent}modules: ['${NUXT_PACKAGE}'],`, ...options)
    return lines.join('\n')
  }
  const [line] = listed
  const [, own, items, comma] = MODULES.exec(lines[line])!
  const list = items.trim() === '' ? `'${NUXT_PACKAGE}'` : `${items.trim()}, '${NUXT_PACKAGE}'`
  lines.splice(line, 1, `${own}modules: [${list}]${comma || ','}`, ...options)
  return lines.join('\n')
}

const CONFIG = /^nuxt\.config\.[cm]?[jt]s$/

/** Plans Gild UI's module in the config: an edit in its standard shape, or the lines to add. */
function planConfig(app: NuxtApp, setup: string, wiring: NuxtWiring): void {
  const lines = createOptions('  ', setup, app.scheme).join('\n')
  const config = app.files.find((path) => CONFIG.test(path))
  if (config === undefined) {
    wiring.manual.push(
      `init found no nuxt.config. Add Gild UI's module to the app's config:\n\nmodules: ['${NUXT_PACKAGE}'],\n${lines}`
    )
    return
  }
  const source = app.readFile(config)!
  if (source.includes(NUXT_PACKAGE)) return
  const after = addNuxtModule(source, setup, app.scheme)
  if (after === undefined) {
    wiring.manual.push(
      `${config} is not the standard shape (one export default defineNuxtConfig({, no gild key, and modules on one line), so init leaves it as it is. Add Gild UI's module to its modules, and its options:\n\nmodules: [..., '${NUXT_PACKAGE}'],\n${lines}`
    )
    return
  }
  wiring.edits.push({ path: config, before: source, after })
}

/** Plans `app.vue`, the root component, rendering inside the providers: an edit, or the lines to add. */
function planRootComponent(app: NuxtApp, base: string, wiring: NuxtWiring): void {
  const path = `${base}app.vue`
  const providers = './theme/Providers.vue'
  const source = app.readFile(path)
  const lines = `import Providers from '${providers}'\n\n<Providers>\n  <NuxtPage />\n</Providers>`
  if (source === undefined) {
    wiring.manual.push(
      `init found no ${path}. Render the app inside the providers, in ${path}:\n\n${lines}`
    )
    return
  }
  if (source.includes(providers)) return
  const after = wrapVueLayout(source, providers, app.isTypeScript)
  if (after === undefined) {
    wiring.manual.push(
      `${path} is not the standard shape (one <template>, and a <script setup> or no script), so init leaves it as it is. Render what its template holds inside the providers:\n\n${lines}`
    )
    return
  }
  wiring.edits.push({ path, before: source, after })
}

/**
 * Plans the wiring of a Nuxt app whose theme files are in `<base>theme`: Gild UI's module in its config
 * (with `setupPath`, the setup module, when the app has init's) and the providers in `app.vue`.
 */
export function planNuxtApp(app: NuxtApp, base: string, setupPath: string | undefined): NuxtWiring {
  const wiring: NuxtWiring = { edits: [], manual: [] }
  if (setupPath === undefined) {
    wiring.manual.push(
      `Add Gild UI's module to the app's config, naming the module of the app that calls configure() of @gild-ui/vue/engine as it loads:\n\nmodules: ['${NUXT_PACKAGE}'],\ngild: { setup: '~/<that module>' },`
    )
  } else {
    planConfig(app, setupPath.slice(base.length), wiring)
  }
  planRootComponent(app, base, wiring)
  return wiring
}
