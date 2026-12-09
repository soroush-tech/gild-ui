import { resolveNumberInput } from './NumberInput'

describe('resolveNumberInput', () => {
  it('takes the defaults', () => {
    expect(resolveNumberInput({}, {}, {})).toEqual({
      variant: 'default',
      spinButtons: 'stacked',
      step: 1,
      smallStep: 0.1,
      largeStep: 10,
      shouldSnapOnStep: false,
    })
    expect(resolveNumberInput({ defaults: { inputVariant: 'outlined' } }, {}, {}).variant).toBe(
      'outlined'
    )
  })

  it('takes its own props over the default props', () => {
    const dp = {
      variant: 'text',
      spinButtons: 'sides',
      step: 2,
      smallStep: 1,
      largeStep: 5,
    } as const
    expect(resolveNumberInput({}, {}, { ...dp, shouldSnapOnStep: true })).toEqual({
      ...dp,
      shouldSnapOnStep: true,
    })
    expect(
      resolveNumberInput(
        {},
        {
          variant: 'underline',
          spinButtons: 'none',
          step: 3,
          smallStep: 0.5,
          largeStep: 20,
          shouldSnapOnStep: false,
        },
        { ...dp, shouldSnapOnStep: true }
      )
    ).toEqual({
      variant: 'underline',
      spinButtons: 'none',
      step: 3,
      smallStep: 0.5,
      largeStep: 20,
      shouldSnapOnStep: false,
    })
  })
})
