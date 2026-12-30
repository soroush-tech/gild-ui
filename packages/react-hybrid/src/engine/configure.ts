import { createCache } from '@umber-style/react'
import {
  STYLE_CACHE_OPTIONS,
  withDefaults,
  type ConfigureOwnProps,
  type ServerStyleProps,
} from '@gild-ui/shared/engine/configureOptions'
import { PREFIX } from '@gild-ui/shared/engine/prefix'
import { configureEngine, type CachePlugin } from './styleEngine'
import type { Configure } from './types'

// The library's own cache, the one the engine writes to: every rule starts with Gild UI's prefix. A style
// that is a function of props comes back with the same contents on every render, and the memo skips
// compiling it again; `alpha()` is written as `color-mix()` alone, with no solid fallback before it.
const styleCache = createCache({ key: PREFIX, ...STYLE_CACHE_OPTIONS })

/** `configure` on the web: the engine's, with the library's cache and the built-in theme where none is given. `animated` is a phone's. */
export const configure: Configure = (...[options = {}]) => {
  configureEngine(
    withDefaults(
      options as ConfigureOwnProps<unknown, object, CachePlugin> & ServerStyleProps,
      styleCache
    ) as Parameters<typeof configureEngine>[0]
  )
}
