// @vitest-environment node
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// An app that imports only `styled` - no theme provider module, no component of a library - must
// still get the engine configured: its own styled module reaches the one module that configures it.
const configure = vi.hoisted(() => vi.fn())
vi.mock('@umber-style/react', async (importOriginal) => {
  const engine = await importOriginal<typeof import('@umber-style/react')>()
  return { ...engine, configure: configure.mockImplementation(engine.configure) }
})

describe('importing only styled', () => {
  beforeEach(() => {
    vi.resetModules()
    configure.mockClear()
  })

  it('configures the engine with the library cache, theme and token modes, once', async () => {
    const { styled, css, keyframes } = await import('./styled')
    await import('./styled')
    expect(configure).toHaveBeenCalledTimes(1)
    expect(configure).toHaveBeenCalledWith(
      expect.objectContaining({
        cache: expect.objectContaining({ key: 'soroush' }),
        modes: expect.objectContaining({ breakpoints: 'raw', 'text.inherit': 'raw' }),
        rawKeys: ['components', 'defaults'],
      })
    )
    // `css` and `keyframes` come through the same module, so they are configured with `styled`.
    expect([typeof styled, typeof css, typeof keyframes]).toEqual([
      'function',
      'function',
      'function',
    ])
  }, 30_000)

  // Last: rendering uses the engine's default style, which can no longer be configured after.
  it('renders with the soroush prefix, into the library cache, with text.inherit as a keyword', async () => {
    const { styled } = await import('./styled')
    const Box = styled('div')({ color: 'red' })
    expect(renderToString(createElement(Box))).toMatch(/class="soroush-[a-z0-9]+"/)
    const { default: styleCache } = await import('../engine/styleCache')
    const { getEngine } = await import('@umber-style/react')
    expect(getEngine().cache.sheet).toBe(styleCache.sheet)
    expect(getEngine().cache.inserted).toBe(styleCache.inserted)
    const { text } = getEngine().refs as unknown as { text: Record<string, string> }
    expect(text.inherit).toBe('inherit')
    expect(text.primary).toMatch(/^var\(--soroush-text-primary/)
  })
})
