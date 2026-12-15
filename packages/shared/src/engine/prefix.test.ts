import { describe, expect, it } from 'vitest'
import { PREFIX, assertPrefix } from './prefix'

describe('assertPrefix', () => {
  it('takes a cache whose key is the prefix, or starts with it and a dash', () => {
    expect(PREFIX).toBe('gild')
    expect(() => assertPrefix({ key: 'gild' })).not.toThrow()
    expect(() => assertPrefix({ key: 'gild-admin' })).not.toThrow()
  })

  it('refuses a cache with another key, or with none', () => {
    expect(() => assertPrefix({ key: 'own' })).toThrow(
      '[gild-ui] The cache given to configure has the key "own": everything Gild UI writes starts with "gild".'
    )
    expect(() => assertPrefix({ key: 'gilded' })).toThrow(/"gilded"/)
    expect(() => assertPrefix({})).toThrow(/has the key undefined/)
  })
})
