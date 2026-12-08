import { describe, expect, it } from 'vitest'
import { flexShouldForwardProp, flexStyles, flexSystemProps } from './Flex'

describe('the styles of Flex', () => {
  it('is a column unless its flexbox props say otherwise', () => {
    expect(flexStyles).toEqual({ display: 'flex', flexDirection: 'column' })
    expect(flexSystemProps[0]({ flexDirection: 'row' })).toEqual({ flexDirection: 'row' })
  })

  it('keeps layout from the element', () => {
    expect(flexShouldForwardProp('layout')).toBe(false)
    expect(flexShouldForwardProp('id')).toBe(true)
  })
})
