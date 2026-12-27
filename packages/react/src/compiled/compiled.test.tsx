import { renderToString } from 'react-dom/server'
import { resetForTests } from '@umber-style/react/testing'
import * as runtime from '@umber-style/vite-react/runtime'
import { afterAll, describe, expect, it, vi } from 'vitest'
import { darkTheme } from '@gild-ui/core/theme'
import { getEngine } from '@gild-ui/react-core/styleEngine'
import { styled } from '@gild-ui/react-core/style/styled'
import { configure, rtl, styleCache } from '../engine'
import libraryCache from '../engine/styleCache'
import { compiled, leaveOut } from './index'

// Each case configures an engine of its own; the setup of the tests configured the one the others use.
afterAll(() => {
  resetForTests()
  configure()
})

describe('the run time of the compiler', () => {
  it("is the engine's", () => {
    expect(compiled).toBe(runtime.compiled)
    expect(leaveOut).toBe(runtime.leaveOut)
  })

  it('is told of the cache the engine makes through configure, with the key and options of styleCache', () => {
    resetForTests()
    const plugin = compiled()
    const connect = vi.spyOn(plugin, 'connect')
    configure({ serverTheme: darkTheme, plugins: [rtl(), plugin] })
    const { cache } = getEngine()
    expect(cache).not.toBe(libraryCache)
    expect(connect).toHaveBeenCalledWith(cache)
    expect(styleCache).toBe(cache)
    expect([cache.prefix, cache.nonce]).toEqual([libraryCache.prefix, libraryCache.nonce])
    const Badge = styled('span')(({ theme }) => ({ color: theme.palette.primary.main }))
    expect(renderToString(<Badge>hello</Badge>)).toMatch(/class="gild-[a-z0-9]+"/)
  })

  it('leaves styleCache the library cache of an app without it', () => {
    resetForTests()
    configure({ serverTheme: darkTheme })
    expect(styleCache).toBe(libraryCache)
    expect(getEngine().cache).toBe(libraryCache)
  })
})
