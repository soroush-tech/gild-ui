import type { Register } from '@gild-ui/core/theme'
import type { Exact } from '../theme/exact'
import { darkTheme, type Theme } from '../theme/themes'
import { assertPrefix, PREFIX } from './prefix'

// The options of `configure`, the same for every binding (React, Vue): only the engine's cache and
// plugin types differ, so each binding passes its own. A binding with options of its own (React's
// `hasServerStyleElements`) passes them as `Extra`.

export interface ConfigureOwnProps<T, Cache, Plugin> {
  /** The theme of anything with no provider above it: the server render, and the first render. Defaults to the built-in `darkTheme`. */
  serverTheme?: T & Exact<T, Theme>
  /** The cache every rule is written to. Defaults to the library's own; with a plugin that makes the sheet of the cache (`compiled()`), the engine makes the cache instead, with the key and options of the library's. `getStyleCache()` of the engine entry returns the one in use. A cache of your own (a shadow root or an iframe as its container) comes from `createCache` of the engine entry, which starts its key with Gild UI's prefix (`gild`, or `gild-admin` for `key: 'admin'`); any other is refused. */
  cache?: Cache
  /** What each declaration goes through before it is written, in order: `[rtl()]` writes both directions of a style in one class. None by default. */
  plugins?: readonly Plugin[]
  /**
   * Whether a styled component remembers the class its style functions gave for the props they read and
   * the theme, and does not call them again for the same props (the engine's `hasInputMemo`). Off by
   * default. A style function must then depend on its props and the theme alone; a component whose
   * functions read anything else turns it off for itself (`styled(tag, { inputMemo: false })`). In
   * development the memo never answers: it runs the functions and warns once when one gave another
   * result for props it had seen.
   */
  hasInputMemo?: boolean
  /**
   * Whether the cache `configure` writes to remembers the class of a style by its contents, and does not
   * compile a style it has seen again (the engine's `hasStyleMemo`, set with `setStyleMemo` of the cache).
   * Gild UI's own cache has it on, and keeps it on when this is left out; `false` turns it off. On a cache
   * of your own it overrides what `createCache` was given. The classes and the rules are the same either
   * way, and in development no memo is used. A phone has no style cache: it ignores the option.
   */
  hasStyleMemo?: boolean
}

/** The options once the app registers its themes: it has no built-in theme to fall back to, so `serverTheme` is required. */
export interface RegisteredConfigureProps<T, Cache, Plugin> extends Omit<
  ConfigureOwnProps<T, Cache, Plugin>,
  'serverTheme'
> {
  /** The theme of anything with no provider above it: the server render, and the first render. */
  serverTheme: T & Exact<T, Theme>
}

/**
 * The option of the React binding's `configure` that no other binding has: whether a server render
 * writes the style elements of its classes.
 */
export interface ServerStyleProps {
  /**
   * Whether a server render with no `CacheProvider` above it (a client component rendered by
   * `renderToString` or a stream) writes a `<style href precedence>` element for the classes of each
   * styled element and provider, which React moves to the head. Default `true`. Set it to `false` when
   * the server puts the CSS of the page into the head itself (`styleServer` of `@gild-ui/react/server`):
   * the page then holds each rule once. In the browser nothing is written as an element, whatever it is.
   */
  hasServerStyleElements?: boolean
}

/** An object type with the members of `T`, written out as one: what an editor shows of the options. */
type Flat<T> = { [K in keyof T]: T[K] } & {}

/**
 * The options `configure` takes: `serverTheme` is required once the app registers its themes. `Extra`, the
 * options of the binding's own, are among them as members of one object, not a second type beside it.
 */
export type ConfigureOptionsOf<T, Cache, Plugin, Extra = unknown> = Register extends {
  themes: unknown
}
  ? Flat<RegisteredConfigureProps<T, Cache, Plugin> & Extra>
  : Flat<ConfigureOwnProps<T, Cache, Plugin> & Extra>

/** The arguments of `configure`: the options, which may be left out until the app registers its themes. */
export type ConfigureArgs<T, Cache, Plugin, Extra = unknown> = Register extends { themes: unknown }
  ? [options: Readonly<RegisteredConfigureProps<T, Cache, Plugin> & Extra>]
  : [options?: Readonly<ConfigureOwnProps<T, Cache, Plugin> & Extra>]

/**
 * The options of `styleCache`, the library's own cache, that are not the engine's defaults: a style that is
 * a function of props comes back with the same contents on every render, and the memo skips compiling it
 * again; `alpha()` is written as `color-mix()` alone, with no solid fallback before it.
 */
export const STYLE_CACHE_OPTIONS = { hasStyleMemo: true, hasColorFallbacks: false } as const

/**
 * Whether `plugin` makes the sheet of a cache (`createSheet`) or is told of a cache once it is made
 * (`connect`), as `compiled()` of a build-time compiler is: the engine does either only for a cache it
 * makes, never for one it is given.
 */
const isCacheMaker = (plugin: object): boolean => 'createSheet' in plugin || 'connect' in plugin

/**
 * The options as the engine takes them: the library's own cache and built-in theme where none is given,
 * and the others as they are. With a plugin that makes the sheet of the cache and no cache of the app's,
 * the engine is given the key, the nonce and the options of the library's cache instead, and makes the
 * cache with the plugins: the classes and rules are those of `styleCache`.
 */
export const withDefaults = <T, Cache extends { readonly nonce?: string }, Plugin extends object>(
  {
    serverTheme,
    cache,
    plugins,
    hasInputMemo,
    hasStyleMemo,
    hasServerStyleElements,
  }: Readonly<ConfigureOwnProps<T, Cache, Plugin> & ServerStyleProps>,
  styleCache: Cache
) => {
  // The prefix is Gild UI's in every app: a cache made with another key is refused.
  if (cache !== undefined) assertPrefix(cache)
  // Only a binding that has the option is given it: the engine of Vue takes no such key.
  const serverStyle = hasServerStyleElements !== undefined && { hasServerStyleElements }
  if (cache === undefined && plugins?.some(isCacheMaker)) {
    return {
      prefix: PREFIX,
      nonce: styleCache.nonce,
      hasColorFallbacks: STYLE_CACHE_OPTIONS.hasColorFallbacks,
      plugins,
      serverTheme: serverTheme ?? darkTheme,
      hasInputMemo,
      hasStyleMemo: hasStyleMemo ?? STYLE_CACHE_OPTIONS.hasStyleMemo,
      ...serverStyle,
    }
  }
  return {
    cache: cache ?? styleCache,
    plugins,
    serverTheme: serverTheme ?? darkTheme,
    hasInputMemo,
    // Left out, the engine leaves the memo of the cache as it is: on, in Gild UI's own.
    hasStyleMemo,
    ...serverStyle,
  }
}
