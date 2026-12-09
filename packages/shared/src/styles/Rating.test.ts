import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  getHoverValue,
  getRatingDisplayValue,
  getRatingIconColor,
  getRatingSteps,
  isRatingFilled,
  parseRating,
  RATING_NONE,
  ratingDecimalShouldForwardProp,
  ratingDecimalStyles,
  ratingEmptyLabelShouldForwardProp,
  ratingEmptyLabelStyles,
  ratingIconShouldForwardProp,
  ratingIconStyles,
  ratingItemShouldForwardProp,
  ratingItemStyles,
  ratingRootStyles,
  ratingShouldForwardProp,
} from './Rating'

const theme = darkTheme as unknown as StyleTheme
const root = {
  theme,
  size: 'md' as const,
  color: 'warning' as const,
  isDisabled: false,
  isReadOnly: false,
  isInField: false,
}

describe('the styles of Rating', () => {
  it('keeps its own props off the elements', () => {
    expect(ratingShouldForwardProp('isReadOnly')).toBe(false)
    expect(ratingShouldForwardProp('m')).toBe(false)
    expect(ratingShouldForwardProp('role')).toBe(true)
    expect(ratingItemShouldForwardProp('partialWidth')).toBe(false)
    expect(ratingEmptyLabelShouldForwardProp('color')).toBe(false)
    expect(ratingIconShouldForwardProp('isFilled')).toBe(false)
    expect(ratingDecimalShouldForwardProp('isActive')).toBe(false)
  })

  it('is a row of icons of its size in a line, or a block in a field', () => {
    expect(ratingRootStyles(root)).toMatchObject({
      display: 'inline-flex',
      fontSize: darkTheme.icon.md,
      cursor: 'pointer',
    })
    expect(ratingRootStyles({ ...root, isInField: true }).display).toBe('flex')
  })

  it('takes no pointer when it is a display or disabled', () => {
    expect(ratingRootStyles(root)).not.toHaveProperty('pointerEvents')
    expect(ratingRootStyles({ ...root, isReadOnly: true })).toMatchObject({
      cursor: 'default',
      pointerEvents: 'none',
    })
    expect(ratingRootStyles({ ...root, isDisabled: true })).toMatchObject({
      opacity: 0.5,
      cursor: 'not-allowed',
      pointerEvents: 'none',
    })
  })

  it('rings the item of the focused radio, and clips a step to its part', () => {
    expect(ratingItemStyles({ theme, color: 'warning' })).toMatchObject({
      position: 'relative',
      '&:has(input:focus-visible)': { outlineOffset: darkTheme.borderWidths.thin },
    })
    expect(ratingItemStyles({ theme, color: 'warning', partialWidth: '50%' })).toMatchObject({
      width: '50%',
      overflow: 'hidden',
      position: 'absolute',
    })
    expect(ratingEmptyLabelStyles({ theme, color: 'warning' })).toMatchObject({ inset: 0 })
  })

  it('colors an icon filled, empty or in error, and grows the active one', () => {
    const icon = {
      theme,
      color: 'warning' as const,
      isFilled: true,
      isActive: true,
      isError: false,
    }
    expect(ratingIconStyles(icon)).toMatchObject({
      color: darkTheme.palette.warning.main,
      transform: 'scale(1.2)',
    })
    expect(getRatingIconColor(theme, { ...icon, isFilled: false })).toBe(darkTheme.text.disabled)
    expect(getRatingIconColor(theme, { ...icon, isFilled: false, isError: true })).toBe(
      darkTheme.palette.error.main
    )
    expect(ratingDecimalStyles({ isActive: false }).transform).toBe('none')
  })
})

describe('the value of a rating', () => {
  it('reads a radio, none for the empty one', () => {
    expect(parseRating('')).toBeNull()
    expect(parseRating('2.5')).toBe(2.5)
  })

  it('shows the focused item, else the rating', () => {
    expect(getRatingDisplayValue(RATING_NONE, 3)).toBe(3)
    expect(getRatingDisplayValue(4, 3)).toBe(4)
  })

  it('fills every item up to what shows, or that one alone', () => {
    expect(isRatingFilled(2, 3, false)).toBe(true)
    expect(isRatingFilled(2, 3, true)).toBe(false)
    expect(isRatingFilled(3, 3, true)).toBe(true)
  })

  it('has one step an item at a precision of 1, and the steps in it below 1', () => {
    expect(getRatingSteps(2, 1, null)).toEqual([{ value: 2 }])
    expect(getRatingSteps(2, 0.5, null)).toEqual([{ value: 1.5, partialWidth: '0%' }, { value: 2 }])
    expect(getRatingSteps(2, 0.5, 1.5)).toEqual([{ value: 1.5, partialWidth: '50%' }, { value: 2 }])
  })
})

describe('getHoverValue', () => {
  const params = { width: 100, max: 5, precision: 1 }

  it('is the item under the pointer, by whole steps', () => {
    expect(getHoverValue({ ...params, offset: 5 })).toBe(1)
    expect(getHoverValue({ ...params, offset: 50 })).toBe(3)
    expect(getHoverValue({ ...params, offset: 95 })).toBe(5)
  })

  it('goes by halves with a finer precision', () => {
    expect(getHoverValue({ ...params, precision: 0.5, offset: 12 })).toBe(1)
    expect(getHoverValue({ ...params, precision: 0.5, offset: 22 })).toBe(1.5)
  })

  it('stays between one step and max', () => {
    expect(getHoverValue({ ...params, offset: -40 })).toBe(1)
    expect(getHoverValue({ ...params, offset: 400 })).toBe(5)
  })
})
