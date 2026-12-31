import '../bridge'
import { configure as configureEngine, getEngine } from '@umber-style/vue'
import type { Cache, CachePlugin } from '@umber-style/vue'
import type { Theme } from '@gild-ui/shared/theme/themes'
import {
  withDefaults,
  type ConfigureArgs,
  type ConfigureOptionsOf,
  type ConfigureOwnProps,
} from '@gild-ui/shared/engine/configureOptions'
import libraryCache, { setEngineCache, setStyleCache } from './styleCache'

export type ConfigureOptions<T = Theme> = ConfigureOptionsOf<T, Cache, CachePlugin>

/**
 * Configures the styling engine, once for the whole program, in the `setup` module of the app:
 * `configure({ serverTheme: themes.light })`. `serverTheme` is the theme of anything with no provider
 * above it - the page until the browser mounts - so pass the same one on the server and in the browser.
 * Every entry of the app may call it: the same options again do nothing.
 */
export function configure<T extends Theme = Theme>(
  ...args: ConfigureArgs<T, Cache, CachePlugin>
): void
export function configure<T extends Theme = Theme>(
  options: Readonly<ConfigureOwnProps<T, Cache, CachePlugin>> = {}
) {
  const engineOptions = withDefaults(options, libraryCache)
  configureEngine(engineOptions)
  // Given no cache, the engine makes one for a plugin that needs it (`compiled()`): `getStyleCache()`
  // reads that one when it is called, else the cache given here, the library's own or the app's.
  setEngineCache('cache' in engineOptions ? () => engineOptions.cache : () => getEngine().cache)
  // `styleCache` (deprecated, removed in 0.6) as before: the library cache, or the one the engine made.
  setStyleCache('cache' in engineOptions ? libraryCache : getEngine().cache)
}
