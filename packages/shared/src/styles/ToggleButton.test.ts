import { describe, expect, it } from 'vitest'
import { alpha } from '@umber-style/core'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  toggleButtonColors,
  toggleButtonShouldForwardProp,
  toggleButtonStyles,
} from './ToggleButton'

const theme = darkTheme as unknown as StyleTheme
const { primary } = darkTheme.palette

describe('the styles of ToggleButton', () => {
  it('keeps its selected state off the Button', () => {
    expect(toggleButtonShouldForwardProp('isSelected')).toBe(false)
    expect(toggleButtonShouldForwardProp('color')).toBe(true)
  })

  it('fills a selected toggle in its color, deeper under the pointer', () => {
    const fill = alpha(primary.main, 0.16)
    const activeFill = alpha(primary.main, 0.24)
    expect(toggleButtonStyles({ theme, color: 'primary', isSelected: true })).toEqual({
      backgroundColor: fill,
      color: primary.main,
      borderColor: primary.main,
      '&:hover:not(:disabled)': { backgroundColor: activeFill },
      '&:active:not(:disabled)': { backgroundColor: activeFill },
    })
  })

  it('draws an unselected toggle neutral, in the neutral color by default', () => {
    const neutral = { color: darkTheme.text.primary, borderColor: darkTheme.border.light }
    expect(toggleButtonStyles({ theme })).toEqual(neutral)
    expect(toggleButtonStyles({ theme, isSelected: true }).borderColor).toBe(
      darkTheme.palette.default.main
    )
  })

  it('makes its fills with the translucency it is given', () => {
    const translucent = (color: string, opacity: number) => `${color}/${opacity}`
    expect(toggleButtonColors(theme, 'primary', true, translucent)).toEqual({
      fill: `${primary.main}/0.16`,
      activeFill: `${primary.main}/0.24`,
      text: primary.main,
      border: primary.main,
    })
    expect(toggleButtonColors(theme, 'primary', false, translucent)).toEqual({
      text: darkTheme.text.primary,
      border: darkTheme.border.light,
    })
  })
})
