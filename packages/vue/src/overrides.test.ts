import { StyleSheet } from '.'
import { mergeOverrides } from './overrides'

const sheet = StyleSheet.create({ a: { color: 'red' }, b: { opacity: 0.5 } })

describe('mergeOverrides', () => {
  it('gives no style and no class for nothing', () => {
    expect(mergeOverrides()).toEqual({ class: [], style: undefined })
    expect(mergeOverrides(undefined, {})).toEqual({
      class: [undefined, undefined, undefined, undefined],
      style: undefined,
    })
  })

  it('spreads the attributes of the parts, the later winning', () => {
    const merged = mergeOverrides({ 'aria-label': 'a', 'data-x': '1' }, { 'aria-label': 'b' })
    expect(merged).toMatchObject({ 'aria-label': 'b', 'data-x': '1' })
  })

  it('joins className and class in order', () => {
    expect(
      mergeOverrides({ className: 'a' }, { class: 'b' }, { className: 'c', class: 'd' }).class
    ).toEqual(['a', undefined, undefined, 'b', 'c', 'd'])
  })

  it('keeps one style as it is, and several as a list', () => {
    expect(mergeOverrides({ style: sheet.a }).style).toBe(sheet.a)
    expect(mergeOverrides({ style: sheet.a }, { style: sheet.b }).style).toEqual([sheet.a, sheet.b])
    expect(mergeOverrides({ style: sheet.a }, {}).style).toBe(sheet.a)
  })
})
