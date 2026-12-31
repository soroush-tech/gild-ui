// The renderer of a Vike app of Vue, rendered by vike-vue: three files next to the shallowest
// +config that extends vike-vue/config - +Layout.vue, every page inside the app's providers;
// +headHtmlEnd, the theme script and the styles the page used, from the HTML vike-vue rendered and
// the context it rendered it with; and +onCreateApp, the app's Vue plugins on each app vike-vue
// creates. A +Layout.vue the app has there already is edited in its standard shape only; any other
// file of the app's own is left as it is, with the lines to add. Nothing here overwrites a file.
import { posix } from 'node:path'
import { VUE_PACKAGE } from '../designSystemPackage'
import { compareText } from '../compareText'
import type { Scheme } from '../templates/templates'
import { readExtensionStyle, toImportSpecifier } from './importPath'
import { insertImport } from './rootEdit'

/** The Vike app of Vue as the renderer's plan reads it. */
export interface VikeVueApp {
  /** Every file of the app's own, by its path from its root. */
  files: readonly string[]
  readFile: (path: string) => string | undefined
  isTypeScript: boolean
  scheme: Scheme
}

/** What the renderer's plan writes and edits, and what it leaves to the developer. */
export interface VikeVueRenderer {
  creates: { path: string; content: string }[]
  edits: { path: string; before: string; after: string }[]
  manual: string[]
}

const isImported = (source: string, specifier: string) =>
  source.includes(`'${specifier}'`) || source.includes(`"${specifier}"`)

const depth = (path: string) => path.split('/').length

/** The files of `folder` (`''` for the app's root) named `+<name>` with an extension `extension` matches. */
function findSetting(
  files: readonly string[],
  folder: string,
  name: string,
  extension = '[cm]?[jt]sx?'
): string | undefined {
  const pattern = new RegExp(String.raw`^\+${name}\.${extension}$`)
  return files.find(
    (path) => posix.dirname(path) === (folder || '.') && pattern.test(posix.basename(path))
  )
}

/** The script of the stored theme, as `+headHtmlEnd` writes it into the head. */
const createThemeScriptLine = (scheme: Scheme) =>
  `const script = \`<script>\${themeScript({ names: ['light', 'dark'], defaultTheme: '${scheme}' })}</script>\``

/** The end of the head vike-vue writes: the theme script, and the styles the page used. */
export function createVueHeadHtmlEndSource(scheme: Scheme, isTypeScript: boolean): string {
  const signature = isTypeScript
    ? 'headHtmlEnd(pageContext: PageContextServer): string'
    : 'headHtmlEnd(pageContext)'
  return `import { themeScript } from '${VUE_PACKAGE}/ThemeScript'
import { extractPageStyles, getStyleCache } from '${VUE_PACKAGE}/engine'
${isTypeScript ? "import type { PageContextServer } from 'vike/types'\n" : ''}
// The script that puts the theme the visitor chose on <html> before the page is painted.
${createThemeScriptLine(scheme)}

/**
 * The end of the page's head, once vike-vue has rendered the page to HTML: the theme script, and
 * the styles the page uses, so it is drawn styled before any script runs. The page's render
 * context says which root theme it declared. https://vike.dev/headHtmlEnd
 */
export default function ${signature} {
  const html = pageContext.pageHtmlString ?? ''
  return script + extractPageStyles(getStyleCache(), html, { context: pageContext.ssrContext }).tag
}
`
}

/** The hook vike-vue calls on each Vue app it creates: the app's plugins installed on it. */
export function createOnCreateAppSource(plugins: string, isTypeScript: boolean): string {
  return `${isTypeScript ? "import type { PageContext } from 'vike/types'\n" : ''}import { installPlugins } from '${plugins}'

// vike-vue runs this as it creates each Vue app - on the server, one for each page; in the
// browser, one - so each gets the app's plugins: https://vike.dev/onCreateApp
export function onCreateApp(pageContext${isTypeScript ? ': PageContext' : ''}) {
  if (pageContext.app) installPlugins(pageContext.app)
}
`
}

/** The layout vike-vue renders every page in: the app's providers, around the page. */
export function createVueLayoutSource(providers: string, isTypeScript: boolean): string {
  return `<script setup${isTypeScript ? ' lang="ts"' : ''}>
import Providers from '${providers}'
</script>

<!-- Every page renders inside the app's providers: Gild UI's themes and base styles. -->
<template>
  <Providers>
    <slot />
  </Providers>
</template>
`
}

// A component's blocks, each opened and closed at the start of a line of its own.
const SCRIPT_SETUP = /^<script\b[^>]*\bsetup\b[^>]*>$/
const SCRIPT = /^<script\b[^>]*>$/

/**
 * The layout component with what its template renders inside `<Providers>`, and their import in its
 * `<script setup>` (one added, in TypeScript when `isTypeScript`, when it has no script); or
 * `undefined` when it is not the standard shape: one `<template>` and one `</template>` at the start
 * of a line, and a `<script setup>` or no script.
 */
export function wrapVueLayout(
  source: string,
  providers: string,
  isTypeScript: boolean
): string | undefined {
  const lines = source.split('\n')
  const opens = lines.flatMap((line, index) => (line === '<template>' ? [index] : []))
  const closes = lines.flatMap((line, index) => (line === '</template>' ? [index] : []))
  if (opens.length !== 1 || closes.length !== 1 || closes[0] < opens[0]) return undefined
  const scripts = lines.flatMap((line, index) => (SCRIPT.test(line) ? [index] : []))
  const setups = scripts.filter((index) => SCRIPT_SETUP.test(lines[index]))
  if (scripts.length !== setups.length || setups.length > 1) return undefined
  const [open] = opens
  const [close] = closes
  const inner = lines.slice(open + 1, close).map((line) => (line === '' ? line : `  ${line}`))
  lines.splice(open + 1, close - open - 1, '  <Providers>', ...inner, '  </Providers>')
  const statement = `import Providers from '${providers}'`
  if (setups.length === 0) {
    const lang = isTypeScript ? ' lang="ts"' : ''
    return `<script setup${lang}>\n${statement}\n</script>\n\n${lines.join('\n')}`
  }
  const start = setups[0] + 1
  const end = lines.indexOf('</script>', start)
  if (end === -1) return undefined
  const script = insertImport(lines.slice(start, end).join('\n'), statement)
  lines.splice(start, end - start, ...script.split('\n'))
  return lines.join('\n')
}

const STREAMING_NOTE =
  'This app streams its pages (stream in a +config, or a +stream file): a streamed page has no HTML for +headHtmlEnd to collect its styles from, so it is drawn unstyled until it hydrates. Turn streaming off for the pages that use Gild UI (stream: false).'

/** The paths of init's theme files the renderer imports. */
export interface VueThemePaths {
  providersPath: string
  pluginsPath: string
}

/** Plans `+Layout.vue`: written when the folder has none, else edited in its standard shape. */
function planLayout(
  app: VikeVueApp,
  folder: string,
  providersPath: string,
  renderer: VikeVueRenderer
): void {
  const layout = findSetting(app.files, folder, 'Layout', 'vue')
  const path = layout ?? posix.join(folder, '+Layout.vue')
  const providers = `${toImportSpecifier(path, providersPath, '')}.vue`
  if (layout === undefined) {
    renderer.creates.push({ path, content: createVueLayoutSource(providers, app.isTypeScript) })
    return
  }
  const source = app.readFile(layout)!
  if (isImported(source, providers)) return
  const after = wrapVueLayout(source, providers, app.isTypeScript)
  if (after === undefined) {
    renderer.manual.push(
      `${layout} is not the standard shape (one <template>, and a <script setup> or no script), so init leaves it as it is. Render what its template holds inside the providers:

import Providers from '${providers}'

<template><Providers>...</Providers></template>`
    )
  } else {
    renderer.edits.push({ path: layout, before: source, after })
  }
}

/**
 * Plans the renderer of a Vike app of vike-vue, given the paths of init's providers and plugins
 * module: `+Layout.vue`, `+headHtmlEnd` and `+onCreateApp` next to the shallowest `+config` that
 * extends vike-vue, each written when the folder has none, or the lines to add.
 */
export function planVikeVueRenderer(app: VikeVueApp, paths: VueThemePaths): VikeVueRenderer {
  const renderer: VikeVueRenderer = { creates: [], edits: [], manual: [] }
  const x = app.isTypeScript ? 'ts' : 'js'
  const configs = app.files.filter(
    (path) =>
      /(?:^|\/)\+config\.[cm]?[jt]s$/.test(path) &&
      isImported(app.readFile(path)!, 'vike-vue/config')
  )
  const config = [...configs].sort((a, b) => depth(a) - depth(b) || compareText(a, b))[0]
  if (config === undefined) {
    const providers = `${toImportSpecifier('pages/+Layout.vue', paths.providersPath, '')}.vue`
    const plugins = toImportSpecifier('pages/+onCreateApp.ts', paths.pluginsPath, '')
    renderer.manual.push(
      `init found no +config that extends vike-vue/config, so it writes no renderer. Next to it, add +Layout.vue:

${createVueLayoutSource(providers, app.isTypeScript)}
+headHtmlEnd.${x}:

${createVueHeadHtmlEndSource(app.scheme, app.isTypeScript)}
and +onCreateApp.${x}:

${createOnCreateAppSource(plugins, app.isTypeScript)}`
    )
    return renderer
  }
  const folder = posix.dirname(config) === '.' ? '' : posix.dirname(config)
  const style = readExtensionStyle(app.readFile(config)!)
  planLayout(app, folder, paths.providersPath, renderer)

  const head = findSetting(app.files, folder, 'headHtmlEnd')
  if (head === undefined) {
    renderer.creates.push({
      path: posix.join(folder, `+headHtmlEnd.${x}`),
      content: createVueHeadHtmlEndSource(app.scheme, app.isTypeScript),
    })
  } else if (!app.readFile(head)!.includes('extractPageStyles')) {
    renderer.manual.push(
      `${head} is the app's own, so init leaves it as it is. Add the theme script and the styles the page uses to what it returns:

import { themeScript } from '${VUE_PACKAGE}/ThemeScript'
import { extractPageStyles, getStyleCache } from '${VUE_PACKAGE}/engine'

${createThemeScriptLine(app.scheme)}
script + extractPageStyles(getStyleCache(), pageContext.pageHtmlString ?? '', { context: pageContext.ssrContext }).tag`
    )
  }

  const hook = findSetting(app.files, folder, 'onCreateApp')
  const hookPath = hook ?? posix.join(folder, `+onCreateApp.${x}`)
  const plugins = toImportSpecifier(hookPath, paths.pluginsPath, style)
  if (hook === undefined) {
    renderer.creates.push({
      path: hookPath,
      content: createOnCreateAppSource(plugins, app.isTypeScript),
    })
  } else if (!isImported(app.readFile(hook)!, plugins)) {
    renderer.manual.push(
      `${hook} is the app's own, so init leaves it as it is. Install the app's plugins on the Vue app it is given:

import { installPlugins } from '${plugins}'

if (pageContext.app) installPlugins(pageContext.app)`
    )
  }

  const isStreaming =
    app.files.some((path) => /(?:^|\/)\+stream\.[cm]?[jt]sx?$/.test(path)) ||
    configs.some((path) => /\bstream\s*:/.test(app.readFile(path)!))
  if (isStreaming) renderer.manual.push(STREAMING_NOTE)
  return renderer
}
