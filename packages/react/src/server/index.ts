// Server only: collects the styles a server render used, and runs a render with the theme cookies of
// its request. It reads the cache of the configured engine, so a page holds each rule once;
// `@umber-style/server` is loaded by this entry alone, and the published map keeps it out of a browser
// build (the `browser` condition resolves to nothing): `withThemeCookies` needs `node:async_hooks`.
import { createInstance } from '@umber-style/server/create-instance'
import { getEngine } from '@gild-ui/react-core/styleEngine'

// One server render with the `Cookie` header of its request: the providers, `themeAttributes` and
// `ThemeScript` called inside it read the choices that `themeCookie()` of `@gild-ui/react/cookie` wrote.
// The engine's, re-exported as it is.
export { withThemeCookies } from '@umber-style/server/request'

type Server = ReturnType<typeof createInstance>

// Made on first use, so importing this entry does not use the engine before the app configured it.
let instance: Server | undefined
const server = () => (instance ??= createInstance(getEngine().cache))

/**
 * The server functions of the engine's cache: `extractCriticalToChunks(html)`,
 * `constructStyleTagsFromChunks(chunks)`, `extractCritical(html)` and `renderStylesToString(html)`.
 * Render the page under `<CacheProvider>` first. The extraction only reads the cache, so one
 * instance serves every request, also at the same time.
 */
export const styleServer: Server = {
  extractCritical: (html) => server().extractCritical(html),
  extractCriticalToChunks: (html) => server().extractCriticalToChunks(html),
  constructStyleTagsFromChunks: (chunks) => server().constructStyleTagsFromChunks(chunks),
  renderStylesToString: (html) => server().renderStylesToString(html),
}
