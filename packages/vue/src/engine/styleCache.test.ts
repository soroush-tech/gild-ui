import { afterEach, describe, expect, it, vi } from 'vitest'
import { getEngine } from '@umber-style/vue'
import { resetForTests } from '@umber-style/vue/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { configure } from './configure'
import { createCache } from './createCache'
import libraryCache, { getStyleCache, styleCache } from './styleCache'

const load = async () => (await import('./styleCache')).default

describe('styleCache', () => {
  afterEach(() => {
    vi.resetModules()
    document.head.replaceChildren()
  })

  it('has the gild key', async () => {
    expect((await load()).key).toBe('gild')
  })

  it('has the nonce of a script of the page', async () => {
    const script = document.createElement('script')
    script.setAttribute('nonce', 'abc')
    document.head.append(script)
    expect((await load()).nonce).toBe('abc')
  })

  it('has no nonce when the page has none', async () => {
    expect((await load()).nonce).toBeUndefined()
  })
})

// `styleCache` of the engine entry (deprecated, removed in 0.6) is a live binding: the cache the engine writes to after `configure`.
describe('the styleCache of the engine entry', () => {
  it('is the cache the engine makes for a plugin that is told of it, with the key and options of the library cache', () => {
    const connect = vi.fn()
    resetForTests()
    configure({
      serverTheme: darkTheme,
      plugins: [{ name: 'told', declaration: () => undefined, connect }],
    })
    const { cache } = getEngine()
    expect(cache).not.toBe(libraryCache)
    expect(styleCache).toBe(cache)
    expect(connect).toHaveBeenCalledWith(cache)
    expect([cache.prefix, cache.nonce]).toEqual([libraryCache.prefix, libraryCache.nonce])
  })

  it('is the library cache of an app without one', () => {
    expect(styleCache).toBe(libraryCache)
    expect(getEngine().cache).toBe(libraryCache)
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
    expect(getStyleCache()).toBe(libraryCache)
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
    expect(getStyleCache()).not.toBe(libraryCache)
    expect(getStyleCache()).toBe(getEngine().cache)
    expect(connect).toHaveBeenCalledWith(getStyleCache())
  })
})
