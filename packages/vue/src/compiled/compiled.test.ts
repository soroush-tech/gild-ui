import * as runtime from '@umber-style/vite-vue/runtime'
import { getEngine } from '@umber-style/vue'
import { resetForTests } from '@umber-style/vue/testing'
import { h } from 'vue'
import { darkTheme } from '@gild-ui/core/theme'
import { configure, rtl, styleCache } from '../engine'
import libraryCache from '../engine/styleCache'
import { View } from '../View'
import { mountThemed } from '../testing/css'
import { compiled, leaveOut } from '.'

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
    expect(
      mountThemed(() => h(View, { m: 1 }))
        .find('div')
        .classes()[0]
    ).toMatch(/^gild-/)
  })

  it('leaves styleCache the library cache of an app without it', () => {
    expect(styleCache).toBe(libraryCache)
    expect(getEngine().cache).toBe(libraryCache)
  })
})
