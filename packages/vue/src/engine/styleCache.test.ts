import { afterEach, describe, expect, it, vi } from 'vitest'

const load = async () => (await import('./styleCache')).default

describe('styleCache', () => {
  afterEach(() => {
    vi.resetModules()
    document.head.replaceChildren()
  })

  it('has the soroush key', async () => {
    expect((await load()).key).toBe('soroush')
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
