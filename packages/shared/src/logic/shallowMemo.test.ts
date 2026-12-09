import { shallowMemo } from './shallowMemo'

describe('shallowMemo', () => {
  it('makes again only when a key, or the keys, change', () => {
    const make = vi.fn((inputs: { a: number; b?: string }) => ({ ...inputs }))
    const memo = shallowMemo(make)
    const first = memo({ a: 1 })
    expect(memo({ a: 1 })).toBe(first)
    expect(make).toHaveBeenCalledOnce()
    const second = memo({ a: 2 })
    expect(second).not.toBe(first)
    expect(memo({ a: 2, b: 'x' })).not.toBe(second)
    expect(make).toHaveBeenCalledTimes(3)
  })
})
