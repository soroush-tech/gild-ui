import { describe, it, expect } from 'vitest'
import { splitAttributes } from './splitAttributes'

describe('splitAttributes', () => {
  it('takes the data-* and aria-* attributes out of the rest', () => {
    const [attributes, rest] = splitAttributes({
      'data-testid': 'a',
      'aria-label': 'b',
      m: 2,
      onClick: undefined,
      database: 'c',
    })
    expect(attributes).toEqual({ 'data-testid': 'a', 'aria-label': 'b' })
    expect(rest).toEqual({ m: 2, onClick: undefined, database: 'c' })
  })

  it('gives two empty records for no props', () => {
    expect(splitAttributes({})).toEqual([{}, {}])
  })
})
