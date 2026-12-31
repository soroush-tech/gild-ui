// The renderer of a Vike app: where its pages render inside Gild UI's style cache and the app's
// providers, and where the styles a page used go into the head of its HTML. With vike-react, two
// files next to the global +config: +Wrapper (the cache and the providers, on the server and in the
// browser) and +headHtmlEnd (the theme script and the styles). An app that renders with hooks of its
// own (+onRenderHtml, +onRenderClient) gets the lines to add: its hooks are never edited. Nothing
// here overwrites a file.
import { posix } from 'node:path'
import { APP_PACKAGE } from '../designSystemPackage'
import { compareText } from '../compareText'
import type { Scheme } from '../templates/templates'
import { readExtensionStyle, toImportSpecifier } from './importPath'
import { createThemeScript } from './nextLayout'

/** The Vike app as the renderer's plan reads it. */
export interface VikeApp {
  /** Every file of the app's own, by its path from its root. */
  files: readonly string[]
  readFile: (path: string) => string | undefined
  isTypeScript: boolean
  hasVikeReact: boolean
  scheme: Scheme
}

/** What the renderer's plan writes, and what it leaves to the developer. */
export interface VikeRenderer {
  creates: { path: string; content: string }[]
  manual: string[]
}

const isImported = (source: string, specifier: string) =>
  source.includes(`'${specifier}'`) || source.includes(`"${specifier}"`)

const depth = (path: string) => path.split('/').length

/** The shallowest of some paths, the first by name among equals, or `undefined` for none. */
const shallowest = (paths: readonly string[]): string | undefined =>
  [...paths].sort((a, b) => depth(a) - depth(b) || compareText(a, b))[0]

/** The files of `folder` (`''` for the app's root) named `+<name>`, of any extension. */
function findSetting(files: readonly string[], folder: string, name: string): string[] {
  const pattern = new RegExp(String.raw`^\+${name}\.[cm]?[jt]sx?$`)
  return files.filter(
    (path) => posix.dirname(path) === (folder || '.') && pattern.test(posix.basename(path))
  )
}

/** The wrapper vike-react renders every page in: Gild UI's style cache and the app's providers. */
export function createWrapperSource(providers: string, isTypeScript: boolean): string {
  const props = isTypeScript ? '{ children }: { readonly children: ReactNode }' : '{ children }'
  return `${isTypeScript ? "import type { ReactNode } from 'react'\n" : ''}import { CacheProvider, getStyleCache } from '${APP_PACKAGE}/engine'
import { Providers } from '${providers}'

/**
 * Every page inside Gild UI's style cache and the app's providers, on the server and in the
 * browser: the server collects the styles the page uses for its head (+headHtmlEnd), and the
 * browser hydrates the page with the same cache.
 */
export default function Wrapper(${props}) {
  return (
    <CacheProvider value={getStyleCache()}>
      <Providers>{children}</Providers>
    </CacheProvider>
  )
}
`
}

/** The end of the head vike-react writes: the theme script, and the styles the page used. */
export function createHeadHtmlEndSource(scheme: Scheme, isTypeScript: boolean): string {
  const signature = isTypeScript
    ? 'headHtmlEnd(pageContext: PageContextServer): string'
    : 'headHtmlEnd(pageContext)'
  return `import { renderToString } from 'react-dom/server'
import { styleServer } from '${APP_PACKAGE}/server'
import { ThemeScript } from '${APP_PACKAGE}/ThemeScript'
${isTypeScript ? "import type { PageContextServer } from 'vike/types'\n" : ''}
// The script that puts the theme the visitor chose on <html> before the page is painted.
const script = renderToString(${createThemeScript(scheme)})

/**
 * The end of the page's head, once vike-react has rendered the page to HTML: the theme script, and
 * the styles the page uses, so it is drawn styled before any script runs.
 */
export default function ${signature} {
  const { extractCriticalToChunks, constructStyleTagsFromChunks } = styleServer
  const html = pageContext.pageHtmlString ?? ''
  return script + constructStyleTagsFromChunks(extractCriticalToChunks(html))
}
`
}

const STREAMING_NOTE =
  'This app streams its pages (stream in a +config, or a +stream file): a streamed page has no HTML for +headHtmlEnd to collect its styles from, so it is drawn unstyled until it hydrates. Turn streaming off for the pages that use Gild UI (stream: false).'

/** Plans +Wrapper and +headHtmlEnd of vike-react, next to the +config that extends it. */
function planVikeReact(app: VikeApp, providersPath: string, renderer: VikeRenderer): void {
  const jsx = app.isTypeScript ? 'tsx' : 'jsx'
  const configs = app.files.filter(
    (path) =>
      /(?:^|\/)\+config\.[cm]?[jt]s$/.test(path) &&
      isImported(app.readFile(path)!, 'vike-react/config')
  )
  const config = shallowest(configs)
  if (config === undefined) {
    const providers = toImportSpecifier('pages/+Wrapper.tsx', providersPath, '')
    renderer.manual.push(
      `init found no +config that extends vike-react/config, so it writes no renderer. Next to it, add +Wrapper.${jsx}:

${createWrapperSource(providers, app.isTypeScript)}
and +headHtmlEnd.${jsx}:

${createHeadHtmlEndSource(app.scheme, app.isTypeScript)}`
    )
    return
  }
  const folder = posix.dirname(config) === '.' ? '' : posix.dirname(config)
  const style = readExtensionStyle(app.readFile(config)!)

  const [wrapper] = findSetting(app.files, folder, 'Wrapper')
  const wrapperPath = wrapper ?? posix.join(folder, `+Wrapper.${jsx}`)
  const providers = toImportSpecifier(wrapperPath, providersPath, style)
  if (wrapper === undefined) {
    renderer.creates.push({
      path: wrapperPath,
      content: createWrapperSource(providers, app.isTypeScript),
    })
  } else if (!isImported(app.readFile(wrapper)!, providers)) {
    renderer.manual.push(
      `${wrapper} is the app's own, so init leaves it as it is. Render what it wraps inside Gild UI's style cache and the providers:

import { CacheProvider, getStyleCache } from '${APP_PACKAGE}/engine'
import { Providers } from '${providers}'

<CacheProvider value={getStyleCache()}><Providers>{children}</Providers></CacheProvider>`
    )
  }

  const [head] = findSetting(app.files, folder, 'headHtmlEnd')
  if (head === undefined) {
    renderer.creates.push({
      path: posix.join(folder, `+headHtmlEnd.${jsx}`),
      content: createHeadHtmlEndSource(app.scheme, app.isTypeScript),
    })
  } else if (!app.readFile(head)!.includes('styleServer')) {
    renderer.manual.push(
      `${head} is the app's own, so init leaves it as it is. Add the theme script and the styles the page uses to what it returns:

import { renderToString } from 'react-dom/server'
import { styleServer } from '${APP_PACKAGE}/server'
import { ThemeScript } from '${APP_PACKAGE}/ThemeScript'

const script = renderToString(${createThemeScript(app.scheme)})
const { extractCriticalToChunks, constructStyleTagsFromChunks } = styleServer
script + constructStyleTagsFromChunks(extractCriticalToChunks(pageContext.pageHtmlString ?? ''))`
    )
  }

  const isStreaming =
    app.files.some((path) => /(?:^|\/)\+stream\.[cm]?[jt]sx?$/.test(path)) ||
    configs.some((path) => /\bstream\s*:/.test(app.readFile(path)!))
  if (isStreaming) renderer.manual.push(STREAMING_NOTE)
}

/** The lines an app that renders with hooks of its own adds to them. */
function planOwnHooks(app: VikeApp, providersPath: string, renderer: VikeRenderer): void {
  const hooks = app.files.filter((path) =>
    /(?:^|\/)\+onRender(?:Html|Client)\.(?:server\.|client\.)?[cm]?[jt]sx?$/.test(path)
  )
  const htmlHooks = hooks.filter((path) => path.includes('+onRenderHtml.'))
  if (htmlHooks.length === 0) {
    renderer.manual.push(
      `init found no renderer: no vike-react and no +onRenderHtml. Add vike-react (https://vike.dev/vike-react) and run init again, or render the page inside Gild UI's style cache and the providers in your own +onRenderHtml and +onRenderClient: https://gild-ui.soroush.design/react/server/`
    )
    return
  }
  if (htmlHooks.every((path) => app.readFile(path)!.includes('styleServer'))) return
  const [first] = htmlHooks
  const providers = toImportSpecifier(
    first,
    providersPath,
    readExtensionStyle(app.readFile(first)!)
  )
  renderer.manual.push(
    `${hooks.join(', ')} render the page with the app's own code, so init leaves them as they are. In both hooks, render the page inside Gild UI's style cache and the providers; in +onRenderHtml, put the theme script and the styles the page used in <head>:

import { CacheProvider, getStyleCache } from '${APP_PACKAGE}/engine'
import { styleServer } from '${APP_PACKAGE}/server'
import { ThemeScript } from '${APP_PACKAGE}/ThemeScript'
import { Providers } from '${providers}'

const page = <CacheProvider value={getStyleCache()}><Providers><Page /></Providers></CacheProvider>
// +onRenderHtml
const html = renderToString(page)
const styles = styleServer.constructStyleTagsFromChunks(styleServer.extractCriticalToChunks(html))
const script = renderToString(${createThemeScript(app.scheme)})
// in <head>: \${dangerouslySkipEscape(script)}\${dangerouslySkipEscape(styles)}
// +onRenderClient: hydrateRoot(container, page)`
  )
}

/**
 * Plans the renderer of a Vike app, given the path of init's providers: vike-react's +Wrapper and
 * +headHtmlEnd, each written when the app has none, or the lines to add to the app's own hooks.
 */
export function planVikeRenderer(app: VikeApp, providersPath: string): VikeRenderer {
  const renderer: VikeRenderer = { creates: [], manual: [] }
  if (app.hasVikeReact) planVikeReact(app, providersPath, renderer)
  else planOwnHooks(app, providersPath, renderer)
  return renderer
}
