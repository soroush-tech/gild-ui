import { h } from 'vue'
import { resetForTests } from '@umber-style/vue/testing'
import { baseTheme, createTheme } from '@gild-ui/core/theme'
import { View } from '../View'
import { mountThemed } from '../testing/css'
import { configure, createCache, styleCache } from '.'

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
