import { ariaAttributesOf, resolveRangeInput } from './RangeInput'

describe('ariaAttributesOf', () => {
  it('keeps the aria-* attributes alone', () => {
    expect(ariaAttributesOf({ 'aria-label': 'Volume', 'data-testid': 'slider' })).toEqual({
      'aria-label': 'Volume',
    })
  })
})

describe('resolveRangeInput', () => {
  const range = { min: 0, max: 10 }

  it('takes the defaults, and the color of the field', () => {
    expect(resolveRangeInput({}, {}, {})).toMatchObject({ min: 0, max: 100 })
    expect(resolveRangeInput(range, {}, {})).toEqual({
      ...range,
      color: 'primary',
      step: 1,
      shiftStep: 10,
      orientation: 'horizontal',
      track: 'normal',
      valueLabel: 'off',
      shouldSwapThumbs: true,
      marks: [],
    })
    expect(resolveRangeInput(range, {}, { color: 'secondary' }).color).toBe('secondary')
    expect(resolveRangeInput(range, {}, { error: true, color: 'secondary' }).color).toBe('error')
  })

  it('takes its own props over the default props, a null step included', () => {
    const dp = {
      step: 2,
      shiftStep: 4,
      orientation: 'vertical',
      track: 'inverted',
      valueLabel: 'on',
      shouldSwapThumbs: false,
    } as const
    expect(resolveRangeInput({ ...range, marks: true }, dp, {})).toMatchObject({
      ...dp,
      marks: [0, 2, 4, 6, 8, 10].map((value) => ({ value })),
    })
    expect(
      resolveRangeInput(
        {
          ...range,
          step: null,
          shiftStep: 1,
          orientation: 'horizontal',
          track: false,
          valueLabel: 'auto',
          shouldSwapThumbs: true,
        },
        dp,
        {}
      )
    ).toMatchObject({
      step: null,
      shiftStep: 1,
      orientation: 'horizontal',
      track: false,
      valueLabel: 'auto',
      shouldSwapThumbs: true,
    })
  })
})
