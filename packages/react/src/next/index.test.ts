// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'

const StyleRegistry = vi.hoisted(() => () => null)
vi.mock('@umber-style/react/next', () => ({ StyleRegistry }))

describe('next', () => {
  it('is the registry of the engine', async () => {
    const next = await import('./index')
    expect(next.StyleRegistry).toBe(StyleRegistry)
  })
})
