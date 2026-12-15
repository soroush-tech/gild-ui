import { createCache as createEngineCache } from '@umber-style/cache'
import type { UmberCache, UmberCacheOptions } from '@umber-style/react'
import { PREFIX } from '@gild-ui/shared/engine/prefix'

/**
 * Makes a cache of your own for `configure` - its styles in a shadow root or an iframe (`container`),
 * a nonce of its own - with every option of the engine's cache. Its key always starts with Gild UI's
 * prefix: none gives `gild`, and `key: 'admin'` gives `gild-admin`, for a page that holds two caches.
 */
export const createCache = ({
  key,
  ...options
}: Readonly<Omit<UmberCacheOptions, 'key'> & { key?: string }> = {}): UmberCache =>
  createEngineCache({ ...options, key: key === undefined ? PREFIX : `${PREFIX}-${key}` })
