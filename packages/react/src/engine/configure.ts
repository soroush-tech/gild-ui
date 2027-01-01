import type { CachePlugin } from '@umber-style/react'
import { configureEngine, getEngine } from '@gild-ui/react-core/styleEngine'
import type { ConfigureCache as Cache } from '@gild-ui/react-core/engine/configure.types'
import type { Theme } from '@gild-ui/shared/theme/themes'
import {
  withDefaults,
  type ConfigureArgs,
  type ConfigureOwnProps,
  type ServerStyleProps,
} from '@gild-ui/shared/engine/configureOptions'
import libraryCache, { setEngineCache, setStyleCache } from './styleCache'

export type { ConfigureOptions } from '@gild-ui/react-core/engine/configure.types'

/**
 * Configures the styling engine, once for the whole program, in the `setup` module of the app:
 * `configure({ serverTheme: themes.light })`. `serverTheme` is the theme of anything with no provider
 * above it - server components, and the page until the browser hydrates - so pass the same one on
 * the server and in the browser. Every entry of the app may call it: the same options again do
 * nothing. `plugins` is the list of plugins of the style: `configure({ serverTheme, plugins: [rtl()] })`
 * mirrors the app for a right-to-left page (`rtl` is exported by `@gild-ui/react/engine`). Raw parts of a theme are marked in the theme itself (`asIs()` and `defineTheme`).
 * `hasServerStyleElements: false` stops a server render from writing the style elements of its classes,
 * for a server that puts the CSS of the page into the head itself (`styleServer` of `@gild-ui/react/server`).
 */
export function configure<T extends Theme = Theme>(
  ...args: ConfigureArgs<T, Cache, CachePlugin, ServerStyleProps>
): void
export function configure<T extends Theme = Theme>(
  options: Readonly<ConfigureOwnProps<T, Cache, CachePlugin> & ServerStyleProps> = {}
) {
  const engineOptions = withDefaults<T, Cache, CachePlugin>(options, libraryCache)
  configureEngine(engineOptions)
  // Given no cache, the engine makes one for a plugin that needs it (`compiled()`): `getStyleCache()`
  // reads that one when it is called, else the cache given here, the library's own or the app's.
  setEngineCache('cache' in engineOptions ? () => engineOptions.cache : () => getEngine().cache)
  // `styleCache` (deprecated, removed in 0.6) as before: the library cache, or the one the engine made.
  setStyleCache('cache' in engineOptions ? libraryCache : getEngine().cache)
}
