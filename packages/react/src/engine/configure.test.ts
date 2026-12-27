import { beforeEach, describe, expect, it, vi } from 'vitest'

// The setup of the tests already loaded `configure` with the real engine: each case loads it, and
// what it is compared with, afresh, over a mock of the engine.
const configureEngine = vi.hoisted(() => vi.fn())
vi.mock('@gild-ui/react-core/styleEngine', () => ({ configureEngine }))

const given = () => configureEngine.mock.calls.at(-1)![0]
let lib: Awaited<ReturnType<typeof load>>
const load = async () => ({
  ...(await import('./configure')),
  ...(await import('@gild-ui/core/theme')),
  styleCache: (await import('./styleCache')).default,
  createCache: (await import('./createCache')).createCache,
})

describe('configure', () => {
  beforeEach(async () => {
    vi.resetModules()
    configureEngine.mockClear()
    lib = await load()
  })

  it('configures the engine with the library cache and the built-in theme', () => {
    lib.configure()
    expect(configureEngine).toHaveBeenCalledTimes(1)
    expect(given()).toEqual({ cache: lib.styleCache, serverTheme: lib.darkTheme })
  })

  it('gives the engine the server theme and the cache the app passes', () => {
    const serverTheme = lib.createTheme(lib.darkTheme, { name: 'own' })
    const cache = lib.createCache({ nonce: 'abc' })
    lib.configure({ serverTheme, cache })
    expect(given().serverTheme).toBe(serverTheme)
    expect(given().cache).toBe(cache)
    expect([cache.key, cache.nonce]).toEqual(['gild', 'abc'])
    expect(lib.createCache().key).toBe('gild')
  })

  it('puts the prefix in front of a key of the app, and takes that cache', () => {
    const cache = lib.createCache({ key: 'admin' })
    expect(cache.key).toBe('gild-admin')
    lib.configure({ cache })
    expect(given().cache).toBe(cache)
  })

  it('refuses a cache with another prefix, or none', () => {
    const foreign = { ...lib.createCache(), key: 'own' }
    expect(() => lib.configure({ cache: foreign })).toThrow(
      '[gild-ui] The cache given to configure has the key "own": everything Gild UI writes starts with "gild".'
    )
    expect(() => lib.configure({ cache: { key: 'gilded' } as never })).toThrow(/"gilded"/)
    expect(() => lib.configure({ cache: {} as never })).toThrow(/has the key undefined/)
    expect(configureEngine).not.toHaveBeenCalled()
  })

  it('gives the engine the plugins the app passes, and none when it passes none', async () => {
    const { rtl } = await import('@umber-style/rtl')
    const plugins = [rtl()]
    lib.configure({ plugins })
    expect(given().plugins).toBe(plugins)
    lib.configure()
    expect(given().plugins).toBeUndefined()
  })

  it('gives the engine the input memo the app asks for, and leaves it to the engine otherwise', () => {
    lib.configure({ hasInputMemo: true })
    expect(given().hasInputMemo).toBe(true)
    lib.configure({ hasInputMemo: false })
    expect(given().hasInputMemo).toBe(false)
    lib.configure()
    expect(given().hasInputMemo).toBeUndefined()
  })

  it('gives the engine the style memo the app asks for, and leaves it out otherwise', () => {
    lib.configure({ hasStyleMemo: false })
    expect(given().hasStyleMemo).toBe(false)
    lib.configure({ hasStyleMemo: true })
    expect(given().hasStyleMemo).toBe(true)
    lib.configure()
    expect(given().hasStyleMemo).toBeUndefined()
  })

  it('passes the raw parts of the theme as they are: its $modes decides, not an option', () => {
    lib.configure({ serverTheme: lib.darkTheme })
    expect(given()).not.toHaveProperty('modes')
    expect(given()).not.toHaveProperty('rawKeys')
    expect(given().serverTheme.$modes).toMatchObject({ breakpoints: 'asIs' })
  })
})
