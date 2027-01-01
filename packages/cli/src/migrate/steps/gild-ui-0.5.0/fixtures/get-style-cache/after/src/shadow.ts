import { styleCache } from '@gild-ui/react/engine'

/** The rules of a cache, the app's own by default. */
export const rulesOf = (styleCache = fallback) => styleCache.registered.size

const fallback = styleCache
