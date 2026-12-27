// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { getEngine } from '@gild-ui/react-core/styleEngine'

const instance = vi.hoisted(() => ({
  extractCritical: vi.fn(() => 'critical'),
  extractCriticalToChunks: vi.fn(() => 'chunks'),
  constructStyleTagsFromChunks: vi.fn(() => 'tags'),
  renderStylesToString: vi.fn(() => 'html'),
}))
const createInstance = vi.hoisted(() => vi.fn(() => instance))
vi.mock('@umber-style/server/create-instance', () => ({ createInstance }))

describe('server', () => {
  it('makes no instance on import, then one for the cache of the configured engine, once', async () => {
    const { styleServer } = await import('./index')
    expect(createInstance).not.toHaveBeenCalled()
    expect(styleServer.extractCritical('<a>')).toBe('critical')
    expect(styleServer.extractCriticalToChunks('<a>')).toBe('chunks')
    expect(styleServer.constructStyleTagsFromChunks({ styles: [] })).toBe('tags')
    expect(styleServer.renderStylesToString('<a>')).toBe('html')
    expect(createInstance).toHaveBeenCalledTimes(1)
    expect(createInstance).toHaveBeenCalledWith(getEngine().cache)
  })
})
