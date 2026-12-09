import { describe, expect, it } from 'vitest'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  isToggleValueSelected,
  nextToggleGroupValue,
  toggleButtonGroupStyles,
} from './ToggleButtonGroup'

const theme = darkTheme as unknown as StyleTheme

describe('the selection of ToggleButtonGroup', () => {
  it('reads a value as selected from a single value or a list', () => {
    expect(isToggleValueSelected('a', null)).toBe(false)
    expect(isToggleValueSelected('a', undefined)).toBe(false)
    expect(isToggleValueSelected('a', 'a')).toBe(true)
    expect(isToggleValueSelected(1, 2)).toBe(false)
    expect(isToggleValueSelected('b', ['a', 'b'])).toBe(true)
    expect(isToggleValueSelected('c', ['a', 'b'])).toBe(false)
  })

  it('selects one value at a time when exclusive, and clears it on a second press', () => {
    expect(nextToggleGroupValue(null, 'a', true)).toBe('a')
    expect(nextToggleGroupValue('a', 'b', true)).toBe('b')
    expect(nextToggleGroupValue('a', 'a', true)).toBeNull()
  })

  it('adds and takes out values of a list otherwise', () => {
    expect(nextToggleGroupValue(null, 'a', false)).toEqual(['a'])
    expect(nextToggleGroupValue('a', 'b', false)).toEqual(['b'])
    expect(nextToggleGroupValue(['a'], 'b', false)).toEqual(['a', 'b'])
    expect(nextToggleGroupValue(['a', 'b'], 'a', false)).toEqual(['b'])
  })
})

describe('the styles of ToggleButtonGroup', () => {
  it('closes the leading edge of a selected button in the color of the group', () => {
    expect(toggleButtonGroupStyles({ theme, color: 'primary' })).toEqual({
      '& > [aria-pressed="true"]:not(:first-of-type)': {
        borderInlineStartColor: darkTheme.palette.primary.main,
      },
    })
    expect(toggleButtonGroupStyles({ theme, orientation: 'vertical' })).toEqual({
      '& > [aria-pressed="true"]:not(:first-of-type)': {
        borderTopColor: darkTheme.palette.default.main,
      },
    })
  })
})
