import { describe, expect, it } from 'vitest'
import { createShouldForwardProp, props } from './shouldForwardProp'

describe('createShouldForwardProp', () => {
  const filter = createShouldForwardProp([...props, 'elevation'])

  it('blocks the names it is given, the style props among them', () => {
    expect(filter('elevation')).toBe(false)
    expect(filter('width')).toBe(false)
  })

  it('forwards every other name, or the ones the platform test passes', () => {
    expect(filter('popovertarget')).toBe(true)
    expect(filter('popovertarget', (prop) => prop !== 'popovertarget')).toBe(false)
    expect(filter('id', () => true)).toBe(true)
  })
})
