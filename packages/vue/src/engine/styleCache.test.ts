import { afterEach, describe, expect, it, vi } from 'vitest'
import { getEngine } from '@umber-style/vue'
import { resetForTests } from '@umber-style/vue/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { configure } from './configure'
import libraryCache, { styleCache } from './styleCache'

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

// `styleCache` of the engine entry is a live binding: the cache the engine writes to after `configure`.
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
