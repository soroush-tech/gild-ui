import { STYLE_CACHE_OPTIONS } from '@gild-ui/shared/engine/configureOptions'
import { createCache } from './createCache'
import type { Cache, UmberCache } from '@umber-style/react'

/**
 * The library's own cache, and the one the engine writes to unless `compiled()` is among the plugins
 * (see `getStyleCache` below): `configureEngine` gives it to the engine, so a `CacheProvider` over it, the extraction with `createInstance(getStyleCache())` and the
 * engine's own styles share one cache, and a page holds each rule once.
 *
 * `hasStyleMemo` and `hasColorFallbacks` are the engine's too, and are given here: an engine given a cache
 * with other style options than its own writes through a second view of the cache, which does not know
 * the rules the page's server style elements already hold, so the browser would write each of them
 * again. A style that is a function of props comes back with the same contents on every render, and
 * the memo skips compiling it again; no style needs value repair, so it is left off, and the
 * memo can run. `alpha()` is written as `color-mix()` alone, with no solid fallback before it: a
 * browser without `color-mix()` drops the tint, where a fallback would paint it opaque.
 *
 * `nonce` is the page's own, read from its scripts so the style element passes a style policy that
 * allows style elements by nonce. It is the `nonce` property, never the attribute, which the
 * browser hides once the page has loaded. An empty string means no nonce.
 *
 * Typed through the engine's binding, whose module the built declarations then name: an app has it.
 */
const libraryCache: UmberCache = createCache({
  ...STYLE_CACHE_OPTIONS,
  nonce:
    typeof document === 'undefined'
      ? undefined
      : document.querySelector<HTMLScriptElement>('script[nonce]')?.nonce || undefined,
})

export default libraryCache

/** Reads the cache the engine writes to: the library's own until `configure` says which (`setEngineCache`). */
let readEngineCache: () => Cache = () => libraryCache

/**
 * The cache the engine writes to, read when it is called: the one `<CacheProvider value={getStyleCache()}>`
 * and the extraction of a page take. After `configure` it is the cache `configure` gave the engine (the
 * library's own above, or the app's own `cache`), or, with `compiled()` of the compiler among the plugins
 * and no cache of the app's, the one the engine made so that the plugin is told of it. Before `configure`
 * it is the library's own cache, which `configure` gives the engine when no plugin makes the cache, and
 * calling it does not start the engine, so `configure` may still come after. Call it where the cache is
 * used (in the render of a page), not once when a module loads: a plugin that makes the cache changes it.
 */
export const getStyleCache = (): Cache => readEngineCache()

/** Makes `read` what `getStyleCache` returns: `configure` calls it. */
export const setEngineCache = (read: () => Cache): void => {
  readEngineCache = read
}

/**
 * The cache the engine writes to, as `configure` left it: the library's own cache above, unless
 * `compiled()` of the compiler is among the plugins, when it is the cache the engine made. A live
 * binding: a module that copies it before `configure` keeps the first.
 *
 * @deprecated Use `getStyleCache()`, which reads the cache when it is called: `styleCache` is removed in
 * Gild UI 0.6, and `npx @gild-ui/cli migrate` rewrites it.
 */
export let styleCache: Cache = libraryCache

/** Makes `cache` the `styleCache` of the engine entry: `configure` calls it. Removed with `styleCache` in 0.6. */
export const setStyleCache = (cache: Cache): void => {
  styleCache = cache
}
