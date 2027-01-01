import { describe, expect, it } from 'vitest'
import { darkTheme } from '../theme/themes'
import { STYLE_CACHE_OPTIONS, withDefaults } from './configureOptions'

describe('withDefaults', () => {
  const styleCache = { key: 'gild', nonce: 'n0nce' }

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
    const plugins = [{ name: 'rtl' }]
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

  it('gives the cache of the library with a plugin that makes no sheet, as it does with none', () => {
    const plugins = [{ name: 'rtl', declaration: () => undefined }]
    expect(withDefaults({ plugins }, styleCache)).toEqual({
      cache: styleCache,
      plugins,
      serverTheme: darkTheme,
    })
  })

  describe('with a plugin that makes the sheet of the cache or is told of it', () => {
    const makers = [
      ['createSheet', { name: 'compiled', createSheet: () => undefined }],
      ['connect', { name: 'compiled', connect: () => undefined }],
    ] as const

    it.each(makers)(
      '(%s) has the engine make the cache, with the key, nonce and options of the library',
      (_hook, plugin) => {
        expect(withDefaults({ plugins: [{ name: 'rtl' }, plugin] }, styleCache)).toEqual({
          prefix: 'gild',
          nonce: 'n0nce',
          hasColorFallbacks: false,
          plugins: [{ name: 'rtl' }, plugin],
          serverTheme: darkTheme,
          hasStyleMemo: true,
        })
      }
    )

    it('has the options of styleCache', () => {
      expect(STYLE_CACHE_OPTIONS).toEqual({ hasStyleMemo: true, hasColorFallbacks: false })
    })

    it('passes the options the app gives', () => {
      const serverTheme = { name: 'light' }
      const plugins = [makers[0][1]]
      const options = withDefaults(
        {
          plugins,
          serverTheme,
          hasInputMemo: true,
          hasStyleMemo: false,
          hasServerStyleElements: false,
        },
        styleCache
      )
      expect(options).toMatchObject({
        serverTheme,
        hasInputMemo: true,
        hasStyleMemo: false,
        hasServerStyleElements: false,
      })
      expect(options).not.toHaveProperty('cache')
    })

    it("writes to the app's own cache when it gives one", () => {
      const cache = { key: 'gild-admin' }
      const plugins = [makers[1][1]]
      expect(withDefaults({ cache, plugins }, styleCache)).toEqual({
        cache,
        plugins,
        serverTheme: darkTheme,
      })
    })
  })

  it('refuses a cache Gild UI did not make', () => {
    expect(() => withDefaults({ cache: { key: 'own' } }, styleCache)).toThrow(/"own"/)
  })
})
