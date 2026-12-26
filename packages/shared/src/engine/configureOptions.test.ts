import { describe, expect, it } from 'vitest'
import { darkTheme } from '../theme/themes'
import { withDefaults } from './configureOptions'

describe('withDefaults', () => {
  const styleCache = { key: 'gild' }

  it("gives the library's own cache and the built-in dark theme where none is given", () => {
    expect(withDefaults({}, styleCache)).toEqual({
      cache: styleCache,
      plugins: undefined,
      serverTheme: darkTheme,
    })
  })

  it('keeps what the app gives', () => {
    const cache = { key: 'gild-admin' }
    const serverTheme = { name: 'light' }
    const plugins = ['rtl']
    expect(withDefaults({ cache, plugins, serverTheme }, styleCache)).toEqual({
      cache,
      plugins,
      serverTheme,
    })
  })

  it('passes hasInputMemo on as it is given', () => {
    expect(withDefaults({ hasInputMemo: true }, styleCache)).toHaveProperty('hasInputMemo', true)
    expect(withDefaults({ hasInputMemo: false }, styleCache)).toHaveProperty('hasInputMemo', false)
    expect(withDefaults({}, styleCache).hasInputMemo).toBeUndefined()
  })

  it('passes hasStyleMemo on as it is given, and leaves it out when it is not', () => {
    expect(withDefaults({ hasStyleMemo: false }, styleCache)).toHaveProperty('hasStyleMemo', false)
    expect(withDefaults({ hasStyleMemo: true }, styleCache)).toHaveProperty('hasStyleMemo', true)
    expect(withDefaults({}, styleCache).hasStyleMemo).toBeUndefined()
  })

  it('passes hasServerStyleElements on when it is given, and has no such key when it is not', () => {
    expect(withDefaults({ hasServerStyleElements: false }, styleCache)).toHaveProperty(
      'hasServerStyleElements',
      false
    )
    expect(withDefaults({}, styleCache)).not.toHaveProperty('hasServerStyleElements')
  })

  it('refuses a cache Gild UI did not make', () => {
    expect(() => withDefaults({ cache: { key: 'own' } }, styleCache)).toThrow(/"own"/)
  })
})
