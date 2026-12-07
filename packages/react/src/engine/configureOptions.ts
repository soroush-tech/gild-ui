import type { Register } from '@gild-ui/core/theme'
import type { Exact } from '../theme/exact'
import { darkTheme, type Theme } from '../theme/themes'
import { assertPrefix } from './prefix'

// The options of `configure`, the same for every binding (React, Vue): only the engine's cache and
// plugin types differ, so each binding passes its own.

export interface ConfigureOwnProps<T, Cache, Plugin> {
  /** The theme of anything with no provider above it: the server render, and the first render. Defaults to the built-in `darkTheme`. */
  serverTheme?: T & Exact<T, Theme>
  /** The cache every rule is written to. Defaults to `styleCache`, the library's own. A cache of your own (a shadow root or an iframe as its container) comes from `createCache` of the engine entry, which starts its key with Gild UI's prefix (`gild`, or `gild-admin` for `key: 'admin'`); any other is refused. */
  cache?: Cache
  /** What each declaration goes through before it is written, in order: `[rtl()]` writes both directions of a style in one class. None by default. */
  plugins?: readonly Plugin[]
}

/** The options once the app registers its themes: it has no built-in theme to fall back to, so `serverTheme` is required. */
export interface RegisteredConfigureProps<T, Cache, Plugin> extends Omit<
  ConfigureOwnProps<T, Cache, Plugin>,
  'serverTheme'
> {
  /** The theme of anything with no provider above it: the server render, and the first render. */
  serverTheme: T & Exact<T, Theme>
}

/** The options `configure` takes: `serverTheme` is required once the app registers its themes. */
export type ConfigureOptionsOf<T, Cache, Plugin> = Register extends { themes: unknown }
  ? RegisteredConfigureProps<T, Cache, Plugin>
  : ConfigureOwnProps<T, Cache, Plugin>

/** The arguments of `configure`: the options, which may be left out until the app registers its themes. */
export type ConfigureArgs<T, Cache, Plugin> = Register extends { themes: unknown }
  ? [options: Readonly<RegisteredConfigureProps<T, Cache, Plugin>>]
  : [options?: Readonly<ConfigureOwnProps<T, Cache, Plugin>>]

/** The options as the engine takes them: the library's own cache and built-in theme where none is given. */
export const withDefaults = <T, Cache extends object, Plugin>(
  { serverTheme, cache, plugins }: Readonly<ConfigureOwnProps<T, Cache, Plugin>>,
  styleCache: Cache
) => {
  // The prefix is Gild UI's in every app: a cache made with another key is refused.
  if (cache !== undefined) assertPrefix(cache)
  return { cache: cache ?? styleCache, plugins, serverTheme: serverTheme ?? darkTheme }
}
