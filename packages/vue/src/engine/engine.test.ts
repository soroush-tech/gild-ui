import { dir, keep, rtl } from '@umber-style/rtl'
import { h } from 'vue'
import { resetForTests } from '@umber-style/vue/testing'
import { darkTheme, createTheme } from '@gild-ui/core/theme'
import { View } from '../View'
import { styled } from '../styled'
import { mountComponent, mountThemed } from '../testing/css'
import { Direction } from '../Direction'
import * as engine from '.'
import libraryCache from './styleCache'

const { configure, createCache, getStyleCache } = engine

const classOf = () =>
  mountThemed(() => h(View, { m: 1 }))
    .find('div')
    .classes()[0]

describe('configure', () => {
  it('writes to the library cache with the gild prefix by default', () => {
    expect(classOf()).toMatch(/^gild-/)
    expect(getStyleCache().extract().css).toContain('gild-')
  })

  it('takes a cache of its own, which writes the same prefix', () => {
    resetForTests()
    const cache = createCache()
    configure({ cache })
    expect(classOf()).toMatch(/^gild-/)
    expect(cache.extract().css).toContain('gild-')
    expect(createCache({ nonce: 'abc' }).nonce).toBe('abc')
  })

  it('puts the prefix in front of a key of the app', () => {
    resetForTests()
    configure({ cache: createCache({ key: 'admin' }) })
    expect(classOf()).toMatch(/^gild-admin-/)
  })

  it('refuses a cache with another prefix', () => {
    resetForTests()
    const foreign = { ...createCache(), key: 'mine' }
    expect(() => configure({ cache: foreign })).toThrow(/starts with "gild"/)
  })

  it('gives the engine the input memo: the second element with the same props calls no style function with it on', () => {
    const callsWith = (hasInputMemo?: boolean) => {
      resetForTests()
      configure({ hasInputMemo })
      const style = vi.fn(({ tone }: { tone: string }) => ({ color: tone }))
      const Box = styled('div', { shouldForwardProp: (prop) => prop !== 'tone' })(style)
      mountThemed(() => [h(Box, { tone: 'red' }), h(Box, { tone: 'red' })])
      return style.mock.calls.length
    }
    // The second element, with the props of the first, calls none of them with the memo on.
    expect(callsWith(false) - callsWith(true)).toBe(1)
    expect(callsWith()).toBe(callsWith(false))
  })

  // The engine is made, and given its options, at its first style.
  it("sets the style memo the app asks for on the library's cache, and leaves it on otherwise", () => {
    const setStyleMemo = vi.spyOn(libraryCache, 'setStyleMemo')
    resetForTests()
    configure()
    classOf()
    expect(setStyleMemo).not.toHaveBeenCalled()
    resetForTests()
    configure({ hasStyleMemo: false })
    classOf()
    expect(setStyleMemo).toHaveBeenLastCalledWith(false)
    resetForTests()
    configure({ hasStyleMemo: true })
    classOf()
    expect(setStyleMemo).toHaveBeenLastCalledWith(true)
    setStyleMemo.mockRestore()
  })

  it('takes the theme of anything with no provider above it', () => {
    resetForTests()
    configure({ serverTheme: createTheme(darkTheme, { name: 'server' }) })
    expect(classOf()).toMatch(/^gild-/)
  })

  it('takes no options at all', () => {
    resetForTests()
    expect(() => configure()).not.toThrow()
    expect(classOf()).toMatch(/^gild-/)
  })
})

describe('right to left', () => {
  it('re-exports the plugin that mirrors the app, and the value of each direction', () => {
    expect([engine.rtl, engine.dir]).toEqual([rtl, dir])
    expect(engine.keep).toBe(keep)
  })

  it('takes the plugins of the app: with rtl(), a class holds both directions', () => {
    resetForTests()
    configure({ plugins: [rtl()] })
    mountThemed(() => h(View, { ml: 1 }))
    const { css } = getStyleCache().extract()
    // `:where()` keeps each rule as strong as the class alone.
    expect(css).toMatch(/:where\(:dir\(ltr\)\)\{margin-left:/)
    expect(css).toMatch(/:where\(:dir\(rtl\)\)\{margin-right:/)
  })

  it('has Direction, a wrapper of the direction that takes no space', () => {
    resetForTests()
    configure()
    const wrapper = mountComponent(Direction, { dir: 'rtl' }, { default: () => 'text' })
    const area = wrapper.find('[dir="rtl"]')
    expect(area.text()).toBe('text')
    expect(area.classes()[0]).toMatch(/^gild-/)
  })
})
