import '../bridge'
import { configure as configureEngine } from '@umber-style/vue'
import type { Cache, CachePlugin } from '@umber-style/vue'
import type { Theme } from '@gild-ui/shared/theme/themes'
import {
  withDefaults,
  type ConfigureArgs,
  type ConfigureOptionsOf,
  type ConfigureOwnProps,
} from '@gild-ui/shared/engine/configureOptions'
import styleCache from './styleCache'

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
  configureEngine(withDefaults(options, styleCache))
}
