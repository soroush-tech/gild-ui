import {
  APP_PACKAGE,
  CORE_PACKAGE,
  HYBRID_PACKAGE,
  NUXT_PACKAGE,
  VUE_PACKAGE,
} from '../designSystemPackage'

/** The first line of every file init writes: a second run finds its own files by it. */
export const MARKER = '// Set up by Gild UI (@gild-ui/cli init).'

/** The first line init wrote while the command line was `@soroush.design/cli`. */
export const FORMER_CLI_MARKER = '// Set up by Gild UI (@soroush.design/cli init).'

// What init wrote under the names it had earlier: an app set up then still owns such files. The
// first names the command line's former package; the second the package an app imports from, which
// the marker named before it named Gild UI; the others are the component library's former names.
const FORMER_MARKERS = [
  FORMER_CLI_MARKER,
  `// Set up by ${APP_PACKAGE} init.`,
  '// Set up by @soroush.design/react-components init.',
  '// Set up by @soroush.tech/design-system init.',
]

/** The first line of a Vue component init writes: the marker, in the comment of a template. */
export const VUE_MARKER = `<!-- ${MARKER.slice('// '.length)}`

/** Whether a file starts with the line init writes, under the current name or a former one. */
export function isSetUpByInit(content: string): boolean {
  return [MARKER, VUE_MARKER, ...FORMER_MARKERS].some((marker) => content.startsWith(marker))
}

/**
 * Whether a setup module calls `setup()` as it loads, as init writes it from 0.5 on: one an earlier
 * init wrote only exports it, and the entries call it below their imports.
 */
export const isSetupRunOnImport = (content: string): boolean => /^setup\(\);?[ \t]*$/m.test(content)

export type Scheme = 'light' | 'dark'

const THEMING_DOCS = 'https://gild-ui.soroush.design/react/theme/'

/**
 * Registers the themes `binding` names with the types of every library: every token and look the
 * themes add is then known to the components, with no declaration of its own. `migrate` writes it
 * too, in the quotes of the file it adds it to.
 */
export const createRegistration = (binding: string, quote = "'") => `
declare module ${quote}${CORE_PACKAGE}/theme${quote} {
  interface Register {
    themes: typeof ${binding}
  }
}
`

const REGISTRATION = createRegistration('themes')

/**
 * The app's themes. The default export is what `defineThemes` returns: named themes, each a
 * `createTheme` call with a literal object last, the shape tools that edit a theme read and write.
 * Each starts from the neutral theme of its scheme (`lightTheme`, `darkTheme`), so the app sets
 * only its brand; the comment shows where. `{}` is the components' customization, the same in every
 * theme, typed by the package the app imports from (`appPackage`).
 */
export function createThemesSource({
  isTypeScript,
  appPackage = APP_PACKAGE,
}: {
  isTypeScript: boolean
  appPackage?: string
}): string {
  return `${MARKER} Your themes: change any value, or add a theme.
// Every token is listed at ${THEMING_DOCS}
import { createTheme, darkTheme, defineThemes, lightTheme } from '${CORE_PACKAGE}/theme'
${
  isTypeScript
    ? `import type { ThemeComponents } from '${appPackage}'
`
    : ''
}
const themes = defineThemes(
  {
    // Brand colors: palette: { primary: { main: ..., light: ..., dark: ..., contrastText: ... } }
    light: createTheme(lightTheme, {}),
    dark: createTheme(darkTheme, {}),
  },
  {}${isTypeScript ? ' satisfies ThemeComponents' : ''}
)
${isTypeScript ? REGISTRATION : ''}
export default themes
`
}

/**
 * The providers the app's root renders inside: every theme of the app, and the package's base page
 * styles. The page shows the theme `useSwitchTheme` chooses, `scheme` until then (the provider's
 * `defaultTheme`, which an app can change). It holds no JSX, so it needs none of the app's JSX settings.
 * In an app of server components (`isClientComponent`, Next.js) it is a client component: the themes
 * hold functions, which cannot cross from the server, so the browser takes them from this module.
 */
export function createProvidersSource({
  isTypeScript,
  scheme,
  themesImport,
  isClientComponent = false,
}: {
  isTypeScript: boolean
  scheme: Scheme
  themesImport: string
  isClientComponent?: boolean
}): string {
  const typeImport = isTypeScript
    ? `import type { ReactNode } from 'react'
`
    : ''
  const props = isTypeScript
    ? `{
  children,
  defaultTheme = '${scheme}',
}: {
  readonly children?: ReactNode
  /** The theme shown while none is chosen: its name in themes, or 'system' to follow the system. */
  readonly defaultTheme?: ThemeSetProviderProps<typeof themes>['defaultTheme']
}`
    : `{ children, defaultTheme = '${scheme}' }`
  const provider = isTypeScript
    ? 'createElement<ThemeSetProviderProps<typeof themes>>'
    : 'createElement'
  const names = isTypeScript
    ? 'Global, ThemeProvider, type ThemeSetProviderProps'
    : 'Global, ThemeProvider'
  const directive = isClientComponent
    ? `'use client'

`
    : ''
  return `${MARKER} The app's root renders inside Providers.
${directive}import { createElement } from 'react'
${typeImport}import { ${names} } from '${APP_PACKAGE}'
import { globalStyles } from '${APP_PACKAGE}/engine'
import themes from '${themesImport}'

/**
 * Gives every component its theme, and draws the page's base styles. Every theme is on the page:
 * useSwitchTheme() chooses one, and the browser keeps the choice.
 */
export function Providers(${props}) {
  return ${provider}(
    ThemeProvider,
    { themes, defaultTheme },
    createElement(Global, { styles: globalStyles }),
    children
  )
}
`
}

/** A plugin of the engine the setup module gives `configure`: its import, and the call that makes it. */
export interface SetupPlugin {
  importLine: string
  call: string
}

/**
 * The plugin a Nuxt app's setup gives the engine: the theme cookies, which keep each theme choice in a
 * cookie too, so the server renders the chosen theme (`@gild-ui/nuxt` reads them).
 */
export const NUXT_SETUP_PLUGINS: readonly SetupPlugin[] = [
  { importLine: `import { themeCookie } from '${NUXT_PACKAGE}/cookie'`, call: 'themeCookie()' },
]

/**
 * The one module that configures the engine, for the whole program: `setup()` gives it the theme
 * the app starts in, which is what a server component reads with no provider above it, and what the
 * page shows until the browser hydrates. The module calls it as it loads, so each entry of the app
 * that runs first imports it before any other module (the root of a Vite app, the root layout of
 * Next.js), or calls `setup()` in a hook that runs before the app renders (`+onCreateGlobalContext`
 * of Vike, an Astro integration, `instrumentation.ts` of Next.js); the same call again does
 * nothing. `lead` is its first line, `themes` the binding of the themes module (`themes` is the
 * default export, or a name it exports) and `theme` the theme the app starts in, as an expression
 * over it.
 */
export function createSetupSource({
  isTypeScript,
  lead = MARKER,
  themesImport,
  themes = { name: 'themes', isDefault: true },
  theme,
  appPackage = APP_PACKAGE,
  plugins = [],
}: {
  isTypeScript: boolean
  lead?: string
  themesImport: string
  themes?: { name: string; isDefault: boolean }
  theme: string
  /** The package whose engine it configures: the React package, or the Vue one. */
  appPackage?: string
  /** The plugins of the engine it gives `configure`, each with its import. None by default. */
  plugins?: readonly SetupPlugin[]
}): string {
  const binding = themes.isDefault ? themes.name : `{ ${themes.name} }`
  const pluginImports = plugins.map(({ importLine }) => `${importLine}\n`).join('')
  const pluginList =
    plugins.length > 0 ? `, plugins: [${plugins.map(({ call }) => call).join(', ')}]` : ''
  return `${lead} Configures the engine once for the whole program.
// What a server component reads with no provider above it, and what the page shows until the
// browser hydrates, is the theme the app starts in. Importing this module configures the engine,
// so every entry of the app imports it first, before any module that styles; the same call again
// does nothing.
import { configure } from '${appPackage}/engine'
${pluginImports}import ${binding} from '${themesImport}'

export function setup()${isTypeScript ? ': void' : ''} {
  configure({ serverTheme: ${theme}${pluginList} })
}

setup()
`
}

/**
 * The providers of an app written once for the web and React Native (`@gild-ui/react-hybrid`): every
 * theme of the app, `scheme` until `useSwitchTheme` chooses one. On the web `ThemeScript` puts the
 * stored choice on a page that was rendered ahead before its first paint, and `Global` draws the page's
 * base styles; on a phone both render nothing, and `PortalHost` is the layer the overlays open in. It
 * holds no JSX, so it needs none of the app's JSX settings.
 */
export function createHybridProvidersSource({
  isTypeScript,
  scheme,
  themesImport,
}: {
  isTypeScript: boolean
  scheme: Scheme
  themesImport: string
}): string {
  const typeImport = isTypeScript
    ? `import type { ReactNode } from 'react'
`
    : ''
  const props = isTypeScript
    ? `{
  children,
  defaultTheme = '${scheme}',
}: {
  readonly children?: ReactNode
  /** The theme shown while none is chosen: its name in themes, or 'system' to follow the system. */
  readonly defaultTheme?: ThemeSetProviderProps<typeof themes>['defaultTheme']
}`
    : `{ children, defaultTheme = '${scheme}' }`
  const provider = isTypeScript
    ? 'createElement<ThemeSetProviderProps<typeof themes>>'
    : 'createElement'
  const names = isTypeScript
    ? `{
  Global,
  PortalHost,
  ThemeProvider,
  ThemeScript,
  type ThemeSetProviderProps,
}`
    : '{ Global, PortalHost, ThemeProvider, ThemeScript }'
  return `${MARKER} The app's root renders inside Providers.
import { createElement } from 'react'
${typeImport}import ${names} from '${HYBRID_PACKAGE}'
import { globalStyles } from '${HYBRID_PACKAGE}/engine'
import themes from '${themesImport}'

/**
 * Gives every component its theme, on the web and on a phone. Every theme is in the app:
 * useSwitchTheme() chooses one. On the web the browser keeps the choice, ThemeScript puts it on a
 * page rendered ahead before its first paint, and Global draws the page's base styles; on a phone
 * both render nothing, and PortalHost is the layer the overlays (Modal, Menu, Tooltip) open in.
 */
export function Providers(${props}) {
  return ${provider}(
    ThemeProvider,
    { themes, defaultTheme },
    createElement(ThemeScript, { names: Object.keys(themes), defaultTheme }),
    createElement(Global, { styles: globalStyles }),
    createElement(PortalHost, null, children)
  )
}
`
}

/**
 * The setup of an app written once for the web and React Native: `setup()` gives the engine the theme
 * the app starts in, which a page shows until it hydrates. The module calls it as it loads, so the
 * entry of the app imports it first, on both platforms; the same call again does nothing.
 */
export function createHybridSetupSource({
  isTypeScript,
  themesImport,
  theme,
}: {
  isTypeScript: boolean
  themesImport: string
  theme: string
}): string {
  return `${MARKER} Configures the engine once, on the web and on a phone.
// A page shows the theme the app starts in until it hydrates. Importing this module configures the
// engine, so the entry of the app imports it first, before any module that styles; the same call
// again does nothing.
import { configure } from '${HYBRID_PACKAGE}/engine'
import themes from '${themesImport}'

export function setup()${isTypeScript ? ': void' : ''} {
  configure({ serverTheme: ${theme} })
}

setup()
`
}

/**
 * The providers of a Vue app, a component its layout renders the pages inside: every theme of the
 * app, `scheme` until `useSwitchTheme` chooses one, and the page's base styles from the theme. The
 * Vue package has no base styles of its own yet (the React package's `globalStyles`), so the
 * component writes them, with `Global`.
 */
export function createVueProvidersSource({
  isTypeScript,
  scheme,
  themesImport,
}: {
  isTypeScript: boolean
  scheme: Scheme
  themesImport: string
}): string {
  const names = isTypeScript ? 'Global, ThemeProvider, type StyleTheme' : 'Global, ThemeProvider'
  return `${VUE_MARKER} The app's pages render inside Providers. -->
<script setup${isTypeScript ? ' lang="ts"' : ''}>
import { ${names} } from '${VUE_PACKAGE}'
import themes from '${themesImport}'

// The page's base styles, from the theme it shows: the font, the colors and the scheme of the page,
// which the components inherit. A Global of the app's own after this one wins.
const page = (theme${isTypeScript ? ': StyleTheme' : ''}) => ({
  '*, *::before, *::after': { boxSizing: 'border-box' },
  'html, body': { margin: 0, padding: 0 },
  html: { colorScheme: theme.colorScheme, fontFamily: theme.fonts.body },
  body: { background: theme.background.primary, color: theme.text.initial },
})
</script>

<!--
  Gives every component its theme, and draws the page's base styles. Every theme is on the page:
  useSwitchTheme() chooses one, and the browser keeps the choice; until then the page shows
  default-theme.
-->
<template>
  <ThemeProvider :themes="themes" default-theme="${scheme}">
    <Global :styles="page" />
    <slot />
  </ThemeProvider>
</template>
`
}

/** A Vue plugin a library installs on the app: `use` once its imports are in. */
export interface VuePlugin {
  /** The package it comes from: a plugins module that imports it has it already. */
  package: string
  /** The import of the plugin itself. */
  importLine: string
  /** What its use reads from a file of the app: its names, and the file, from the code folder. */
  local?: { names: string; module: string }
  /** The line that installs it on `app`. */
  use: string
}

/**
 * The module that installs the Vue plugins of the app on each Vue app it creates (on a server, one
 * for each page; in the browser, one): the entry of each framework calls `installPlugins(app)`, and
 * `add` puts a library's `app.use(...)` here, above `return app`. `plugins` are the ones it starts
 * with, each with the specifier of what it reads.
 */
export function createVuePluginsSource({
  isTypeScript,
  plugins = [],
}: {
  isTypeScript: boolean
  plugins?: readonly { plugin: VuePlugin; specifier: string }[]
}): string {
  const imports = plugins.flatMap(({ plugin, specifier }) => getVuePluginImports(plugin, specifier))
  const uses = plugins.map(({ plugin }) => `  ${plugin.use}\n`).join('')
  return `${MARKER} The Vue plugins of the app.
${isTypeScript ? "import type { App } from 'vue'\n" : ''}${imports.map((line) => `${line}\n`).join('')}
/**
 * Installs the app's Vue plugins on each app it creates: on a server, one for each page, and one in
 * the browser. A library's goes here, app.use(plugin), one a line: npx @gild-ui/cli add writes it.
 */
export function installPlugins(app${isTypeScript ? ': App): App' : ')'} {
${uses}  return app
}
`
}

/**
 * The Nuxt plugin that installs the app's Vue plugins (`installPlugins` of the plugins module at
 * `pluginsImport`) on each Vue app Nuxt creates: on a server, one for each request; in the browser, one.
 */
export function createNuxtPluginSource(pluginsImport: string): string {
  return `${MARKER} Installs the app's Vue plugins on each Vue app Nuxt creates.
import { defineNuxtPlugin } from 'nuxt/app'
import { installPlugins } from '${pluginsImport}'

// Nuxt runs it as it creates each Vue app: on a server, one for each request; in the browser, one.
export default defineNuxtPlugin((nuxtApp) => {
  installPlugins(nuxtApp.vueApp)
})
`
}

/** The imports of `plugin`, its own and that of what it reads from `specifier`, one a line. */
export const getVuePluginImports = (plugin: VuePlugin, specifier: string): string[] => [
  plugin.importLine,
  ...(plugin.local ? [`import ${plugin.local.names} from '${specifier}'`] : []),
]

const IMPORT_LINE = /^import .+ from ['"][^'"]+['"]$/

/**
 * The plugins module with `plugin` installed above its `return app`, importing what it reads from
 * `specifier`; or `undefined` when the module is not init's, in its standard shape: one
 * `return app` line.
 */
export function addVuePlugin(
  source: string,
  plugin: VuePlugin,
  specifier: string
): string | undefined {
  const lines = source.split('\n')
  const returns = lines.flatMap((line, index) => (line.trim() === 'return app' ? [index] : []))
  if (!isSetUpByInit(source) || returns.length !== 1) return undefined
  const [returnLine] = returns
  const indent = lines[returnLine].slice(0, lines[returnLine].indexOf('return'))
  lines.splice(returnLine, 0, `${indent}${plugin.use}`)
  // The imports go after the last one, or after the first line, when the module has none.
  const lastImport = lines.findLastIndex((line) => IMPORT_LINE.test(line))
  lines.splice(lastImport === -1 ? 1 : lastImport + 1, 0, ...getVuePluginImports(plugin, specifier))
  return lines.join('\n')
}
