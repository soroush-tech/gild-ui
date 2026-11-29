import { beforeEach, describe, expect, it, vi } from 'vitest'
import { baseTheme, tokenModes } from '@gild-ui/core/theme'

const configure = vi.fn()
vi.mock('@umber-style/react', () => ({ configure }))

// Each test imports the module afresh after resetModules; under a loaded machine (the commit hook
// runs every package at once) that import alone can take more than the default 5 seconds.
const IMPORT_TIMEOUT_MS = 30_000

describe('styleEngine', { timeout: IMPORT_TIMEOUT_MS }, () => {
  beforeEach(() => {
    vi.resetModules()
    configure.mockClear()
  })

  it('configures the engine on import, once, with the library cache, the base theme and the token modes', async () => {
    const { default: styleCache } = await import('./engine/styleCache')
    await import('./styleEngine')
    await import('./styleEngine')
    expect(configure).toHaveBeenCalledTimes(1)
    expect(configure.mock.calls[0][0]).toEqual({
      cache: styleCache,
      theme: baseTheme,
      modes: tokenModes,
      rawKeys: ['components', 'defaults'],
    })
  })

  it('leaves the keys of the options to the library: no prefix and no nonce of its own', async () => {
    await import('./styleEngine')
    expect(configure.mock.calls[0][0]).not.toHaveProperty('prefix')
    expect(configure.mock.calls[0][0]).not.toHaveProperty('nonce')
  })
})
