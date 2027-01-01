// An Astro app whose parts are Vue components (@astrojs/vue): each part is a Vue app of its own, so
// the app's plugins go on each through the `appEntrypoint` of the integration (`src/vueApp`), and a
// Vue server render writes no style element, so a middleware puts the styles each page uses in its
// head. Nothing here overwrites a file; the config is edited in its standard shape.
import { VUE_PACKAGE } from '../designSystemPackage'
import { toImportSpecifier } from './importPath'

/** The Astro app as the plan reads it. */
export interface AstroVueApp {
  /** Every file of the app's own, by its path from its root. */
  files: readonly string[]
  readFile: (path: string) => string | undefined
  isTypeScript: boolean
}

/** What the plan writes and edits, and what it leaves to the developer. */
export interface AstroVueWiring {
  creates: { path: string; content: string }[]
  edits: { path: string; before: string; after: string }[]
  manual: string[]
}

/** The entry of every Vue app of the page: the app's plugins installed on it. */
export function createVueAppSource(plugins: string, isTypeScript: boolean): string {
  return `${isTypeScript ? "import type { App } from 'vue'\n" : ''}import { installPlugins } from '${plugins}'

// @astrojs/vue runs this on each Vue app it creates - one for each Vue part of a page - so each
// gets the app's plugins: https://docs.astro.build/en/guides/integrations-guide/vue/#appentrypoint
export default function installAppPlugins(app${isTypeScript ? ': App' : ''}) {
  installPlugins(app)
}
`
}

/** The middleware that puts the styles each page uses in its head. */
export const MIDDLEWARE_SOURCE = `import { defineMiddleware } from 'astro:middleware'
import { extractPageStyles, getStyleCache } from '${VUE_PACKAGE}/engine'

/**
 * Puts the styles each page uses in its head, from the HTML its Vue parts rendered, so it is drawn
 * styled before any script runs: on the server for each request, and at build time for each
 * prerendered page. https://docs.astro.build/en/guides/middleware/
 */
export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next()
  if (!response.headers.get('content-type')?.includes('text/html')) return response
  const html = await response.text()
  const styles = extractPageStyles(getStyleCache(), html).tag
  return new Response(html.replace('</head>', \`\${styles}</head>\`), response)
})
`

const ENTRYPOINT = '/src/vueApp'

/**
 * The Astro config with `appEntrypoint` given to its one `vue()`, or `undefined` when it is not the
 * standard shape: one `vue()` call with no options. The config itself when it names the entry.
 */
export function addAppEntrypoint(source: string, entrypoint = ENTRYPOINT): string | undefined {
  if (source.includes('appEntrypoint')) return source
  const calls = source.match(/\bvue\(\)/g) ?? []
  if (calls.length !== 1) return undefined
  return source.replace(/\bvue\(\)/, `vue({ appEntrypoint: '${entrypoint}' })`)
}

/**
 * Plans the Vue parts of an Astro app, given the config's text as the setup's wiring leaves it
 * (`config`, its path and text), and the plugins module: `src/vueApp` and the `appEntrypoint` that
 * names it, and the middleware of the styles.
 */
export function planAstroVue(
  app: AstroVueApp,
  config: { path: string; source: string } | undefined,
  paths: { pluginsPath: string }
): AstroVueWiring {
  const wiring: AstroVueWiring = { creates: [], edits: [], manual: [] }
  const x = app.isTypeScript ? 'ts' : 'js'
  const has = (pattern: RegExp) => app.files.find((path) => pattern.test(path))

  const entry = has(/^src\/vueApp\.[cm]?[jt]s$/)
  const entryPath = entry ?? `src/vueApp.${x}`
  if (entry === undefined) {
    const plugins = toImportSpecifier(entryPath, paths.pluginsPath, '')
    wiring.creates.push({ path: entryPath, content: createVueAppSource(plugins, app.isTypeScript) })
  }
  const edited = config && addAppEntrypoint(config.source)
  if (edited === undefined) {
    const reason = config
      ? `${config.path} is not the standard shape (one vue() with no options)`
      : 'init found no astro.config'
    wiring.manual.push(
      `${reason}, so init leaves it as it is. Give the Vue integration the app's entry, which installs its plugins on each Vue app: vue({ appEntrypoint: '${ENTRYPOINT}' })`
    )
  } else if (edited !== config!.source) {
    wiring.edits.push({ path: config!.path, before: config!.source, after: edited })
  }

  const middleware = has(/^src\/middleware(?:\/index)?\.[cm]?[jt]s$/)
  if (middleware === undefined) {
    wiring.creates.push({ path: `src/middleware.${x}`, content: MIDDLEWARE_SOURCE })
  } else if (!app.readFile(middleware)!.includes('extractPageStyles')) {
    wiring.manual.push(
      `${middleware} is the app's own, so init leaves it as it is. Put the styles each page uses in its head, with sequence() of astro:middleware next to your own:\n\n${MIDDLEWARE_SOURCE}`
    )
  }
  return wiring
}
