import { StyleSheet } from '../engine/styleEngine'
import { mergeOverrides } from './overrides'

const { a, b } = StyleSheet.create({ a: { opacity: 0.1 }, b: { opacity: 0.2 } })

describe('mergeOverrides', () => {
  it('is nothing for nothing', () => {
    expect(mergeOverrides(undefined, {})).toEqual({ className: undefined, style: undefined })
  })

  it('keeps one style as it is, and makes a list of several, the later last', () => {
    expect(mergeOverrides({ style: a }).style).toBe(a)
    expect(mergeOverrides({ style: a }, { style: b }).style).toEqual([a, b])
  })

  it('joins the classes and spreads the attributes, the later winning', () => {
    expect(
      mergeOverrides(
        { className: 'one', 'aria-label': 'first' },
        { className: 'two', 'aria-label': 'second', 'data-row': 2 }
      )
    ).toEqual({
      className: 'one two',
      style: undefined,
      'aria-label': 'second',
      'data-row': 2,
    })
  })
})
