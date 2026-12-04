import { StyleSheet } from '@gild-ui/react-native'
import { mergeOverrides } from './props'

const { first, second } = StyleSheet.create({ first: { opacity: 0.1 }, second: { opacity: 0.2 } })

describe('mergeOverrides', () => {
  it('spreads the attributes, the later part winning', () => {
    expect(
      mergeOverrides({ 'aria-label': 'a', 'data-x': '1' }, { 'aria-label': 'b' })
    ).toMatchObject({
      'aria-label': 'b',
      'data-x': '1',
    })
  })

  it('keeps one style as it is, joins several in order, and gives none when there is none', () => {
    expect(mergeOverrides({ style: first }).style).toBe(first)
    expect(mergeOverrides({ style: first }, undefined, { style: second }).style).toEqual([
      first,
      second,
    ])
    expect(mergeOverrides(undefined, {}).style).toBeUndefined()
  })
})
