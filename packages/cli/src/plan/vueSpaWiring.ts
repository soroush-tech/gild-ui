// The entry of a Vue app rendered in the browser (Vite and `createApp`, as create-vue writes it):
// the setup module imported first, the app's plugins installed on the app it creates, and its root
// component - the one `createApp` is given - rendering inside the app's providers. Each file is
// edited in its standard shape only, and the lines to add are printed for any other.
import { posix } from 'node:path'
import { readExtensionStyle, toImportSpecifier } from './importPath'
import { insertImport } from './rootEdit'
import { addSetupImport, describeLateSetup } from './setupWiring'
import { wrapVueLayout, type VueThemePaths } from './vikeVueWiring'

/** The Vue app as the entry's plan reads it. */
export interface VueSpaApp {
  /** Every file of the app's own, by its path from its root. */
  files: readonly string[]
  readFile: (path: string) => string | undefined
  isTypeScript: boolean
}

/** What the entry's plan edits, and what it leaves to the developer. */
export interface VueSpaWiring {
  edits: { path: string; before: string; after: string }[]
  manual: string[]
}

// The one call that creates the app, and the name the app is kept under when there is one.
const CREATE_APP = /(?:(const|let) (\w+) = )?createApp\((\w+)\)/g

/** The files that create the app: a script that imports `createApp` from vue and calls it. */
const findEntries = (app: VueSpaApp) =>
  app.files.filter((path) => {
    if (!/\.[cm]?[jt]s$/.test(path) || /\.(test|spec)\./.test(path)) return false
    const source = app.readFile(path)!
    return /\bcreateApp\(/.test(source) && /from ['"]vue['"]/.test(source)
  })

/**
 * The entry with `installPlugins` around the app it creates (`installPlugins(app)` below
 * `const app = createApp(App)`, or `installPlugins(createApp(App))`) and its import, or `undefined`
 * when it is not the standard shape: one `createApp(<component>)`.
 */
export function addInstallPlugins(source: string, plugins: string): string | undefined {
  const calls = [...source.matchAll(CREATE_APP)]
  if (calls.length !== 1) return undefined
  const [call] = calls
  const [text, , name] = call
  const end = call.index + text.length
  const semicolon = source[end] === ';' ? ';' : ''
  const edited = name
    ? `${source.slice(0, end + semicolon.length)}\ninstallPlugins(${name})${semicolon}${source.slice(end + semicolon.length)}`
    : `${source.slice(0, call.index)}installPlugins(${text})${source.slice(end)}`
  return insertImport(edited, `import { installPlugins } from '${plugins}'`)
}

/** The root component's file, from the import of the name `createApp` is given, when it is a `.vue` file of the app. */
function findRoot(app: VueSpaApp, entry: string, source: string): string | undefined {
  const component = [...source.matchAll(CREATE_APP)][0]?.[3]
  if (component === undefined) return undefined
  const specifier = new RegExp(String.raw`import ${component} from ['"](\.{1,2}/[^'"]+\.vue)['"]`)
  const found = specifier.exec(source)?.[1]
  const path = found && posix.join(posix.dirname(entry), found)
  return path && app.files.includes(path) ? path : undefined
}

/**
 * Plans the entry of a Vue app rendered in the browser, given the paths of init's theme files: the
 * setup module (`setupPath`, when init wrote it) imported first and `installPlugins` in the entry,
 * and `<Providers>` in the root component's template, or the lines to add.
 */
export function planVueSpaEntry(
  app: VueSpaApp,
  paths: VueThemePaths & { setupPath: string | undefined }
): VueSpaWiring {
  const wiring: VueSpaWiring = { edits: [], manual: [] }
  const entries = findEntries(app)
  const providersLines = (root: string) =>
    `import Providers from '${toImportSpecifier(root, paths.providersPath, '')}.vue'\n\n<template><Providers>...</Providers></template>`
  if (entries.length !== 1) {
    const found =
      entries.length === 0
        ? 'init found no file that calls createApp( of vue.'
        : `init found more than one file that calls createApp( (${entries.join(', ')}) and edits none.`
    const setup = paths.setupPath ? `import '<path to ${paths.setupPath}>'\n` : ''
    const first = paths.setupPath ? ' the import of the setup module first, and' : ''
    wiring.manual.push(
      `${found} In the file that creates the app,${first} the app's plugins on the app it creates:

${setup}import { installPlugins } from '<path to ${paths.pluginsPath}>'

installPlugins(createApp(App)).mount('#app')

and render what the root component's template holds inside the providers:

import Providers from '<path to ${paths.providersPath}>'`
    )
    return wiring
  }
  const [entry] = entries
  const source = app.readFile(entry)!
  const style = readExtensionStyle(source)
  const plugins = toImportSpecifier(entry, paths.pluginsPath, style)
  const setup = paths.setupPath && toImportSpecifier(entry, paths.setupPath, style)
  const isInstalled = source.includes('installPlugins(')
  const withPlugins = isInstalled ? source : addInstallPlugins(source, plugins)
  const after =
    withPlugins !== undefined && setup ? addSetupImport(withPlugins, setup) : withPlugins
  const late = setup && describeLateSetup(entry, source, setup)
  if (late) wiring.manual.push(late)
  if (after === undefined) {
    const setupLine = setup ? `, make import '${setup}' its first import` : ''
    wiring.manual.push(
      `${entry} is not the standard shape (one createApp(App)), so init leaves it as it is. Add import { installPlugins } from '${plugins}' to it${setupLine}, and install the plugins on the app it creates: installPlugins(createApp(App)).`
    )
  } else if (after !== source) {
    wiring.edits.push({ path: entry, before: source, after })
  }

  const root = findRoot(app, entry, source)
  if (root === undefined) {
    wiring.manual.push(
      `init found no root component of the app (the .vue file ${entry} gives createApp). Render what its template holds inside the providers:\n\n${providersLines('src/App.vue')}`
    )
    return wiring
  }
  const rootSource = app.readFile(root)!
  const providers = `${toImportSpecifier(root, paths.providersPath, '')}.vue`
  if (rootSource.includes(providers)) return wiring
  const wrapped = wrapVueLayout(rootSource, providers, app.isTypeScript)
  if (wrapped === undefined) {
    wiring.manual.push(
      `${root} is not the standard shape (one <template>, and a <script setup> or no script), so init leaves it as it is. Render what its template holds inside the providers:\n\n${providersLines(root)}`
    )
  } else {
    wiring.edits.push({ path: root, before: rootSource, after: wrapped })
  }
  return wiring
}
