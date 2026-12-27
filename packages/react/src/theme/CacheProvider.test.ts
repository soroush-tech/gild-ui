import { describe, expect, it } from 'vitest'
import { createCache } from '@umber-style/cache'
import { getEngine } from '@gild-ui/react-core/styleEngine'
import { CacheProvider } from './CacheProvider'

describe('CacheProvider', () => {
  it('gives the cache of the configured engine when it has no value', () => {
    const { props } = CacheProvider({ children: 'x' })
    expect(props.value).toBe(getEngine().cache)
    expect(props.children).toBe('x')
  })

  it('gives the cache it was given', () => {
    const value = createCache({ key: 'own' })
    expect(CacheProvider({ value }).props.value).toBe(value)
  })
})
