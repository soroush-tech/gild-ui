import { dir, keep, rtl } from '@umber-style/rtl'
import { h } from 'vue'
import { resetForTests } from '@umber-style/vue/testing'
import { baseTheme, createTheme } from '@gild-ui/core/theme'
import { View } from '../View'
import { mountComponent, mountThemed } from '../testing/css'
import { Direction } from '../Direction'
import * as engine from '.'

const { configure, createCache, styleCache } = engine

const classOf = () =>
  mountThemed(() => h(View, { m: 1 }))
    .find('div')
    .classes()[0]

describe('configure', () => {
  it('writes to the library cache with the soroush prefix by default', () => {
    expect(classOf()).toMatch(/^soroush-/)
    expect(styleCache.extract().css).toContain('soroush-')
  })

  it('takes a cache and a prefix of its own', () => {
    resetForTests()
    configure({ cache: createCache({ key: 'mine' }), prefix: 'mine' })
    expect(classOf()).toMatch(/^mine-/)
  })

  it('takes the theme of anything with no provider above it', () => {
    resetForTests()
    configure({ serverTheme: createTheme(baseTheme, { name: 'server' }) })
    expect(classOf()).toMatch(/^soroush-/)
  })

  it('takes no options at all', () => {
    resetForTests()
    expect(() => configure()).not.toThrow()
    expect(classOf()).toMatch(/^soroush-/)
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
    const { css } = styleCache.extract()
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
    expect(area.classes()[0]).toMatch(/^soroush-/)
  })
})
