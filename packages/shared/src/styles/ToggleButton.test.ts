import { describe, expect, it } from 'vitest'
import { alpha } from '@umber-style/core'
import { lightTheme } from '@gild-ui/core/theme'
import { contrastRatio } from '@gild-ui/core/utils'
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

  // The theme's neutral color is a text color too: a selected toggle in it reads on its own fill
  // (WCAG 1.4.3, 4.5:1).
  it('writes a selected toggle in the neutral color in that color, readable on its fill', () => {
    // The fill painted over the page, as the browser paints it.
    const over = (color: string, opacity: number, surface: string) =>
      `#${[1, 3, 5]
        .map((at) => {
          const [top, bottom] = [color, surface].map((hex) =>
            Number.parseInt(hex.slice(at, at + 2), 16)
          )
          return Math.round(top * opacity + bottom * (1 - opacity))
            .toString(16)
            .padStart(2, '0')
        })
        .join('')}`
    for (const each of [lightTheme, darkTheme]) {
      const page = each.background.primary
      const colors = toggleButtonColors(each, 'default', true, (fill, opacity) =>
        over(fill, opacity, page)
      )
      expect(colors.text).toBe(each.palette.default.main)
      expect(contrastRatio(colors.text, colors.fill)).toBeGreaterThanOrEqual(4.5)
    }
    expect(toggleButtonStyles({ theme, isSelected: true }).color).toBe(
      darkTheme.palette.default.main
    )
  })
})
