import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { resetForTests } from '@umber-style/react/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { getEngine } from '@gild-ui/react-core/styleEngine'
import { configure } from './configure'
import { createCache } from './createCache'
import styleCache, { getStyleCache, styleCache as engineStyleCache } from './styleCache'

const load = async () => (await import('./styleCache')).default

describe('styleCache', () => {
  it('has key "gild"', () => {
    expect(styleCache.key).toBe('gild')
  })

  it('exposes an inserted map and a sheet', () => {
    expect(styleCache).toHaveProperty('inserted')
    expect(styleCache).toHaveProperty('sheet')
  })
})

// The engine is made, and given its options, at its first style: `getEngine()` makes it.
describe('the memo of styleCache', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    styleCache.setStyleMemo(true)
    resetForTests()
    configure({ serverTheme: darkTheme })
  })

  it('is turned off by configure({ hasStyleMemo: false }), and on again by true', () => {
    const setStyleMemo = vi.spyOn(styleCache, 'setStyleMemo')
    resetForTests()
    configure({ serverTheme: darkTheme, hasStyleMemo: false })
    getEngine()
    expect(setStyleMemo).toHaveBeenLastCalledWith(false)
    resetForTests()
    configure({ serverTheme: darkTheme, hasStyleMemo: true })
    getEngine()
    expect(setStyleMemo).toHaveBeenLastCalledWith(true)
  })

  it('is left as the cache was made, on, when configure is not given hasStyleMemo', () => {
    const setStyleMemo = vi.spyOn(styleCache, 'setStyleMemo')
    resetForTests()
    configure({ serverTheme: darkTheme })
    getEngine()
    expect(setStyleMemo).not.toHaveBeenCalled()
  })
})

describe('the nonce of styleCache', () => {
  beforeEach(() => vi.resetModules())

  afterEach(() => {
    vi.unstubAllGlobals()
    document.head.innerHTML = ''
  })

  it('is the nonce of the first script that has one', async () => {
    const script = document.createElement('script')
    script.nonce = 'abc123'
    document.head.append(script)
    expect((await load()).nonce).toBe('abc123')
  })

  it('is none when no script has one', async () => {
    document.head.append(document.createElement('script'))
    expect((await load()).nonce).toBeUndefined()
  })

  it('is none when the script holds an empty one', async () => {
    const script = document.createElement('script')
    script.setAttribute('nonce', '')
    document.head.append(script)
    expect((await load()).nonce).toBeUndefined()
  })

  it('is none, and nothing throws, where there is no document', async () => {
    vi.stubGlobal('document', undefined)
    expect((await load()).nonce).toBeUndefined()
  })
})

// `styleCache` of the engine entry (deprecated, removed in 0.6) is a live binding: the cache the engine writes to after `configure`.
describe('the styleCache of the engine entry', () => {
  afterEach(() => {
    resetForTests()
    configure({ serverTheme: darkTheme })
  })

  it('is the cache the engine makes for a plugin that is told of it, with the key and options of the library cache', () => {
    const connect = vi.fn()
    resetForTests()
    configure({
      serverTheme: darkTheme,
      plugins: [{ name: 'told', declaration: () => undefined, connect }],
    })
    const { cache } = getEngine()
    expect(cache).not.toBe(styleCache)
    expect(engineStyleCache).toBe(cache)
    expect(connect).toHaveBeenCalledWith(cache)
    expect([cache.prefix, cache.nonce]).toEqual([styleCache.prefix, styleCache.nonce])
  })

  it('is the library cache of an app without one', () => {
    resetForTests()
    configure({ serverTheme: darkTheme })
    expect(engineStyleCache).toBe(styleCache)
    expect(getEngine().cache).toBe(styleCache)
  })
})

// `getStyleCache()` reads the cache the engine writes to when it is called.
describe('getStyleCache', () => {
  afterEach(() => {
    resetForTests()
    configure({ serverTheme: darkTheme })
  })

  it('is the library cache before configure, and does not start the engine, so configure may come after', async () => {
    resetForTests()
    vi.resetModules()
    const fresh = await import('./styleCache')
    const { configure: configureFresh } = await import('./configure')
    expect(fresh.getStyleCache()).toBe(fresh.default)
    expect(() => configureFresh({ serverTheme: darkTheme })).not.toThrow()
    expect(fresh.getStyleCache()).toBe(fresh.default)
  })

  it('is the library cache the engine writes to, after configure of an app without one', () => {
    resetForTests()
    configure({ serverTheme: darkTheme })
    expect(getStyleCache()).toBe(styleCache)
  })

  it("is the app's own cache, given to configure", () => {
    const own = createCache({ key: 'own' })
    resetForTests()
    configure({ serverTheme: darkTheme, cache: own })
    expect(getStyleCache()).toBe(own)
  })

  it('is the cache the engine makes for a plugin that is told of it, read when it is called', () => {
    const connect = vi.fn()
    resetForTests()
    configure({
      serverTheme: darkTheme,
      plugins: [{ name: 'told', declaration: () => undefined, connect }],
    })
    expect(getStyleCache()).not.toBe(styleCache)
    expect(getStyleCache()).toBe(getEngine().cache)
    expect(connect).toHaveBeenCalledWith(getStyleCache())
  })
})
