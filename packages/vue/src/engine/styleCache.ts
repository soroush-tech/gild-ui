import { STYLE_CACHE_OPTIONS } from '@gild-ui/shared/engine/configureOptions'
import { createCache } from './createCache'
import type { Cache, UmberCache } from '@umber-style/vue'

/**
 * The library's own cache, the one `configure` gives the engine unless the app brings its own or uses
 * `compiled()` (see `getStyleCache` below): the
 * same key and options as the library cache of `@gild-ui/react`, so a class has the same name in both
 * packages. `nonce` is the page's own, read from its scripts so the style element passes a style policy
 * that allows style elements by nonce; an empty string means no nonce.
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
 * The cache the engine writes to, read when it is called: the one `extractPageStyles(getStyleCache(), html)`
 * and `getStyleCache().extract()` read. After `configure` it is the cache `configure` gave the engine (the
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
