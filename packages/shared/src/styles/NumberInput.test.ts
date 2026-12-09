import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  clampNumber,
  formatNumber,
  getNumberInputMode,
  getNumberInputSpinIcon,
  getNumberKeyAction,
  getNumberStepState,
  getNumberSyntax,
  numberInputContentShouldForwardProp,
  numberInputContentStyles,
  numberInputDecrementStyles,
  numberInputIncrementStyles,
  numberInputInputShouldForwardProp,
  numberInputInputStyles,
  numberInputRootStyles,
  numberInputShouldForwardProp,
  numberInputSpinButtonsStyles,
  numberInputSpinShouldForwardProp,
  parseNumber,
  settleNumber,
  stepNumber,
} from './NumberInput'

const theme = darkTheme as unknown as StyleTheme
const frame = {
  theme,
  color: 'primary' as const,
  variant: 'outlined' as const,
  isError: false,
  isDisabled: false,
  isFullWidth: false,
  isInField: false,
}
const frameStyle = (overrides: Partial<typeof frame> & { textColor?: 'secondary' } = {}) =>
  numberInputRootStyles[1]({ ...frame, ...overrides })

describe('the styles of NumberInput', () => {
  it('keeps its own props off the elements', () => {
    expect(numberInputShouldForwardProp('isError')).toBe(false)
    expect(numberInputShouldForwardProp('m')).toBe(false)
    expect(numberInputShouldForwardProp('id')).toBe(true)
    expect(numberInputInputShouldForwardProp('sizeToken')).toBe(false)
    expect(numberInputContentShouldForwardProp('edge')).toBe(false)
    expect(numberInputSpinShouldForwardProp('isSide')).toBe(false)
    expect(numberInputSpinShouldForwardProp('disabled')).toBe(true)
  })

  it('is a frame in a line, in its accent color, or a block in a field', () => {
    expect(frameStyle()).toMatchObject({
      display: 'inline-flex',
      color: darkTheme.palette.primary.main,
      borderColor: darkTheme.palette.primary.light,
      '&:focus-within': { borderColor: darkTheme.palette.primary.main },
    })
    expect(frameStyle({ isInField: true })).toMatchObject({ display: 'flex', width: 'fit-content' })
    expect(frameStyle({ isFullWidth: true, isInField: true })).toMatchObject({
      display: 'flex',
      width: '100%',
    })
    expect(frameStyle({ textColor: 'secondary' }).color).toBe(darkTheme.text.secondary)
  })

  it('takes the error color, and is faded and inert when disabled', () => {
    expect(frameStyle({ isError: true })).toMatchObject({
      borderColor: darkTheme.palette.error.main,
      '&:focus-within': { borderColor: darkTheme.palette.error.main },
    })
    expect(frameStyle({ isDisabled: true })).toMatchObject({
      opacity: 0.5,
      pointerEvents: 'none',
    })
  })

  it('pads the field by its size, centered between side buttons', () => {
    const { md } = darkTheme.sizes
    expect(numberInputInputStyles({ theme, sizeToken: 'md', isCentered: false })).toMatchObject({
      textAlign: 'start',
      paddingTop: darkTheme.space[md.paddingTop],
      fontSize: darkTheme.fontSizes[md.fontSize],
    })
    expect(numberInputInputStyles({ theme, sizeToken: 'md', isCentered: true }).textAlign).toBe(
      'center'
    )
  })

  it('gives the content the room of its edge', () => {
    const { md } = darkTheme.sizes
    expect(numberInputContentStyles({ theme, edge: 'start', sizeToken: 'md' })).toMatchObject({
      paddingInlineStart: darkTheme.space[md.paddingLeft],
    })
    expect(numberInputContentStyles({ theme, edge: 'end', sizeToken: 'md' })).toMatchObject({
      paddingInlineEnd: darkTheme.space[md.paddingRight],
    })
  })

  it('stacks the buttons in a column, or puts each beside the field with a divider', () => {
    expect(numberInputSpinButtonsStyles({ theme })).toMatchObject({ flexDirection: 'column' })
    const stacked = { theme, color: 'primary' as const, isSide: false }
    const side = { ...stacked, isSide: true }
    expect(numberInputIncrementStyles[0](stacked)).toMatchObject({ flex: '1 1 0px', minHeight: 0 })
    expect(numberInputIncrementStyles[0](side)).toMatchObject({ flex: '0 0 auto' })
    expect(numberInputIncrementStyles[0](side)).not.toHaveProperty('minHeight')
    expect(numberInputIncrementStyles[1](stacked)).toEqual({})
    expect(numberInputIncrementStyles[1](side)).toHaveProperty('borderInlineStart')
    expect(numberInputDecrementStyles[1](side)).toHaveProperty('borderInlineEnd')
  })

  it('draws a plus and a minus beside the field, chevrons stacked', () => {
    expect(getNumberInputSpinIcon(1, true)).toBe('add')
    expect(getNumberInputSpinIcon(-1, true)).toBe('remove')
    expect(getNumberInputSpinIcon(1, false)).toBe('expand_less')
    expect(getNumberInputSpinIcon(-1, false)).toBe('expand_more')
  })
})

describe('formatNumber', () => {
  it('writes every digit, ungrouped, by default', () => {
    expect(formatNumber(1234567.891, 'en-US')).toBe('1234567.891')
    expect(formatNumber(0.0001, 'en-US')).toBe('0.0001')
  })

  it("follows its locale's decimal mark and digits", () => {
    expect(formatNumber(1.5, 'de-DE')).toBe('1,5')
    expect(formatNumber(12, 'ar-EG')).toBe('١٢')
  })

  it('takes a format of its own over the default', () => {
    expect(formatNumber(1234.5, 'en-US', { useGrouping: true })).toBe('1,234.5')
    expect(formatNumber(0.5, 'en-US', { style: 'percent' })).toBe('50%')
    expect(formatNumber(2, 'en-US', { minimumFractionDigits: 2 })).toBe('2.00')
  })
})

describe('parseNumber', () => {
  const english = getNumberSyntax('en-US')

  it('reads whole and fractional numbers, signed', () => {
    expect(parseNumber('12', english)).toBe(12)
    expect(parseNumber('12.5', english)).toBe(12.5)
    expect(parseNumber('-3.25', english)).toBe(-3.25)
    expect(parseNumber('.5', english)).toBe(0.5)
    expect(parseNumber('7.', english)).toBe(7)
  })

  it('reads a minus the way a keyboard or a locale writes it', () => {
    expect(parseNumber(`${String.fromCodePoint(0x2212)}3`, english)).toBe(-3)
  })

  it('ignores group marks, spaces and symbols', () => {
    expect(parseNumber('1,234.5', english)).toBe(1234.5)
    expect(parseNumber('$ 1 200', english)).toBe(1200)
  })

  it("reads a locale's decimal mark and digits", () => {
    expect(parseNumber('1,5', getNumberSyntax('de-DE'))).toBe(1.5)
    expect(parseNumber('١٢٫٥', getNumberSyntax('ar-EG'))).toBe(12.5)
  })

  it('reads a percent as its fraction', () => {
    const percent = getNumberSyntax('en-US', { style: 'percent' })
    expect(parseNumber('50%', percent)).toBe(0.5)
    expect(parseNumber('12.5', percent)).toBe(0.125)
  })

  it('has no number for text with no digits', () => {
    expect(parseNumber('', english)).toBeNull()
    expect(parseNumber('-', english)).toBeNull()
    expect(parseNumber('abc', english)).toBeNull()
    expect(parseNumber('.', english)).toBeNull()
  })
})

describe('getNumberSyntax', () => {
  it('names the decimal mark, the digits and whether it is a percent', () => {
    expect(getNumberSyntax('en-US')).toMatchObject({ decimal: '.', isPercent: false })
    expect(getNumberSyntax('de-DE').decimal).toBe(',')
    expect(getNumberSyntax('en-US').digits).toEqual(
      Array.from({ length: 10 }, (_, digit) => String(digit))
    )
    expect(getNumberSyntax('en-US', { style: 'percent' }).isPercent).toBe(true)
  })

  it('is the same for a format with no fraction, which must not break it', () => {
    expect(getNumberSyntax('de-DE', { maximumFractionDigits: 0 }).decimal).toBe(',')
  })
})

describe('the number of a field', () => {
  const english = getNumberSyntax('en-US')

  it('is clamped to the bounds it has', () => {
    expect(clampNumber(5)).toBe(5)
    expect(clampNumber(-5, 0)).toBe(0)
    expect(clampNumber(50, undefined, 10)).toBe(10)
  })

  it('settles a draft: none, empty, a number clamped, or the last number', () => {
    expect(settleNumber(null, 3, english)).toBe(3)
    expect(settleNumber('  ', 3, english)).toBeNull()
    expect(settleNumber('42', 3, english, 0, 10)).toBe(10)
    expect(settleNumber('-', 3, english)).toBe(3)
  })

  it('steps from the number, or from 0, onto the grid when it snaps, within the bounds', () => {
    const params = { direction: 1 as const, size: 1, step: 1, shouldSnapOnStep: false }
    expect(stepNumber({ ...params, base: null })).toBe(1)
    expect(stepNumber({ ...params, base: 0.1, size: 0.2 })).toBe(0.3)
    expect(stepNumber({ ...params, base: 1.4, shouldSnapOnStep: true })).toBe(2)
    expect(stepNumber({ ...params, base: 1.4, step: 2, min: 1, shouldSnapOnStep: true })).toBe(3)
    expect(stepNumber({ ...params, base: 9.5, max: 10 })).toBe(10)
    expect(stepNumber({ ...params, base: 0, direction: -1, min: 0 })).toBe(0)
  })

  it('reads a key as a step, a jump to a bound, a commit, or nothing', () => {
    const steps = { step: 1, smallStep: 0.1, largeStep: 10, min: 0, max: 100 }
    const key = (name: string, modifiers: { altKey?: boolean; shiftKey?: boolean } = {}) =>
      getNumberKeyAction({ key: name, altKey: false, shiftKey: false, ...modifiers }, steps)
    expect(key('Enter')).toEqual({ type: 'commit' })
    expect(key('ArrowUp')).toEqual({ type: 'step', direction: 1, size: 1 })
    expect(key('ArrowDown', { altKey: true })).toEqual({ type: 'step', direction: -1, size: 0.1 })
    expect(key('ArrowUp', { shiftKey: true })).toEqual({ type: 'step', direction: 1, size: 10 })
    expect(key('Home')).toEqual({ type: 'edge', value: 0 })
    expect(key('End')).toEqual({ type: 'edge', value: 100 })
    expect(key('a')).toBeNull()
    expect(
      getNumberKeyAction(
        { key: 'Home', altKey: false, shiftKey: false },
        { step: 1, smallStep: 0.1, largeStep: 10 }
      )
    ).toBeNull()
  })

  it('steps up and down until its bounds, and not at all when frozen', () => {
    expect(getNumberStepState(null, false)).toEqual({ canIncrement: true, canDecrement: true })
    expect(getNumberStepState(null, false, 0, 10)).toEqual({
      canIncrement: true,
      canDecrement: true,
    })
    expect(getNumberStepState(10, false, 0, 10)).toEqual({
      canIncrement: false,
      canDecrement: true,
    })
    expect(getNumberStepState(0, false, 0, 10)).toEqual({
      canIncrement: true,
      canDecrement: false,
    })
    expect(getNumberStepState(5, true, 0, 10)).toEqual({
      canIncrement: false,
      canDecrement: false,
    })
  })

  it('asks for a numeric keyboard for whole numbers from 0 up, else a decimal one', () => {
    expect(getNumberInputMode(0, 1)).toBe('numeric')
    expect(getNumberInputMode(undefined, 1)).toBe('decimal')
    expect(getNumberInputMode(0, 0.5)).toBe('decimal')
  })
})
