import { renderToString } from 'react-dom/server'
import { resetForTests } from '@umber-style/react/testing'
import * as runtime from '@umber-style/vite-react/runtime'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { darkTheme } from '@gild-ui/core/theme'
import { configure, getStyleCache, rtl } from '@gild-ui/react/engine'
import { styled } from '@gild-ui/react/styled'
import { compiled, leaveOut } from './runtime'

// `getStyleCache()` before any `configure` with `compiled()`: the library's own cache.
const libraryCache = getStyleCache()

beforeEach(() => {
  resetForTests()
})

describe('the run time of the compiler', () => {
  it("is the engine's, re-exported as it is", () => {
    expect(compiled).toBe(runtime.compiled)
    expect(leaveOut).toBe(runtime.leaveOut)
  })

  it('is told of the cache the engine makes through configure of @gild-ui/react, with the key and options of the library cache', () => {
    const plugin = compiled()
    const connect = vi.spyOn(plugin, 'connect')
    configure({ serverTheme: darkTheme, plugins: [rtl(), plugin] })
    const cache = getStyleCache()
    expect(cache).not.toBe(libraryCache)
    expect(connect).toHaveBeenCalledWith(cache)
    expect([cache.prefix, cache.nonce]).toEqual([libraryCache.prefix, libraryCache.nonce])
    const Badge = styled('span')(({ theme }) => ({ color: theme.palette.primary.main }))
    expect(renderToString(<Badge>hello</Badge>)).toMatch(/class="gild-[a-z0-9]+"/)
  })

  it('leaves getStyleCache() the library cache of an app without it', () => {
    configure({ serverTheme: darkTheme })
    expect(getStyleCache()).toBe(libraryCache)
  })
})
