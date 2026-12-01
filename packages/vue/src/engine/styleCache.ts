import { createCache } from '@umber-style/cache'
import type { UmberCache } from '@umber-style/vue'

/**
 * The library's own cache, the one `configure` gives the engine unless the app brings its own: the
 * same key and options as `styleCache` of `@gild-ui/react`, so a class has the same name in both
 * packages. `nonce` is the page's own, read from its scripts so the style element passes a style policy
 * that allows style elements by nonce; an empty string means no nonce.
 */
const styleCache: UmberCache = createCache({
  key: 'soroush',
  hasStyleMemo: true,
  hasColorFallbacks: false,
  nonce:
    typeof document === 'undefined'
      ? undefined
      : document.querySelector<HTMLScriptElement>('script[nonce]')?.nonce || undefined,
})

export default styleCache
