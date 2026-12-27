import { STYLE_CACHE_OPTIONS } from '@gild-ui/shared/engine/configureOptions'
import { createCache } from './createCache'
import type { Cache, UmberCache } from '@umber-style/vue'

/**
 * The library's own cache, the one `configure` gives the engine unless the app brings its own or uses
 * `compiled()` (see `styleCache` below): the
 * same key and options as `styleCache` of `@gild-ui/react`, so a class has the same name in both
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

/**
 * `styleCache` as the engine entry exports it: the cache the engine writes to, read when it is used, after
 * `configure`. It is the library's own cache above, unless `compiled()` of the compiler is among the
 * plugins: the engine then makes the cache, so that the plugin is told of it, and `configure` puts that
 * cache here. So `<CacheProvider value={styleCache}>` and the extraction of a page read the cache the
 * engine writes to either way. A live binding: a module that copies it before `configure` keeps the first.
 */
export let styleCache: Cache = libraryCache

/** Makes `cache` the `styleCache` of the engine entry: `configure` calls it. */
export const setStyleCache = (cache: Cache): void => {
  styleCache = cache
}
