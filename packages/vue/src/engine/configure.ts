import '../bridge'
import { configure as configureEngine } from '@umber-style/vue'
import type { Cache, CachePlugin } from '@umber-style/vue'
import type { Register } from '@gild-ui/core/theme'
import type { Exact } from '../../../react/src/theme/exact'
import { baseTheme, type AppTheme, type Theme } from '../../../react/src/theme/themes'
import styleCache from './styleCache'

interface ConfigureOwnProps<T> {
  /** The theme of anything with no provider above it: the server render, and the first render. Defaults to the built-in `baseTheme`. */
  serverTheme?: T & Exact<T, AppTheme>
  /** The cache every rule is written to. Defaults to `styleCache`, the library's own. */
  cache?: Cache
  /** The class prefix. It is the prefix of the cache, which is `soroush` for `styleCache`, so leave it out unless the cache is your own. */
  prefix?: string
  /** What each declaration goes through before it is written, in order: `[rtl()]` writes both directions of a style in one class. None by default. */
  plugins?: readonly CachePlugin[]
}

/** The options once the app registers its themes: it has no built-in theme to fall back to, so `serverTheme` is required. */
interface RegisteredConfigureProps<T> extends Omit<ConfigureOwnProps<T>, 'serverTheme'> {
  /** The theme of anything with no provider above it: the server render, and the first render. */
  serverTheme: T & Exact<T, AppTheme>
}

export type ConfigureOptions<T = Theme> = Register extends { themes: unknown }
  ? RegisteredConfigureProps<T>
  : ConfigureOwnProps<T>

/**
 * Configures the styling engine, once for the whole program, in the `setup` module of the app:
 * `configure({ serverTheme: themes.light })`. `serverTheme` is the theme of anything with no provider
 * above it - the page until the browser mounts - so pass the same one on the server and in the browser.
 * Every entry of the app may call it: the same options again do nothing.
 */
export function configure<T extends Theme = Theme>(
  ...args: Register extends { themes: unknown }
    ? [options: Readonly<RegisteredConfigureProps<T>>]
    : [options?: Readonly<ConfigureOwnProps<T>>]
): void
export function configure<T extends Theme = Theme>({
  serverTheme,
  cache,
  prefix,
  plugins,
}: Readonly<ConfigureOwnProps<T>> = {}) {
  configureEngine({
    cache: cache ?? styleCache,
    prefix,
    plugins,
    serverTheme: serverTheme ?? baseTheme,
  })
}
