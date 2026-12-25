import { alpha } from '@umber-style/core'
import { get } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import type { ButtonColor } from '../props/Button'
import type { StyleTheme, Theme } from '../theme/themes'

/** A Button is the root's target: everything but the toggle's own state goes on to it. */
export const toggleButtonShouldForwardProp = (prop: string) => prop !== 'isSelected'

/** What the root's styles read. */
export interface ToggleButtonStyleProps {
  theme: StyleTheme
  color?: ButtonColor
  isSelected?: boolean
}

/**
 * The colors of a toggle, for each platform to draw: selected, a translucent fill in the active
 * color (`fill`, and `activeFill` under the pointer or a finger), its text and border in that color;
 * unselected, neutral text and border. `default` is a surface tone, too faint to read as text, so a
 * selected toggle in it takes the theme's text. `translucent` makes the fills: the engine's `alpha`,
 * or a platform's own.
 */
export const toggleButtonColors = <Fill>(
  theme: Pick<Theme, 'palette' | 'text' | 'border'>,
  color: ButtonColor,
  isSelected: boolean,
  translucent: (color: string, opacity: number) => Fill
) => {
  if (isSelected) {
    const { main } = theme.palette[color]
    return {
      fill: translucent(main, 0.16),
      activeFill: translucent(main, 0.24),
      text: color === 'default' ? get(theme, 'text.primary') : main,
      border: main,
    }
  }
  return { text: get(theme, 'text.primary'), border: get(theme, 'border.light') }
}

// Layered over Button's `outlined` styles (the wrapper's styles win). Selected:
// translucent fill in the active color. Unselected: neutral text and border -
// only the colors change, so Button keeps the border width and hover/active fades.
export const toggleButtonStyles = ({
  theme,
  color = themeDefault(theme, 'neutralColor', 'default'),
  isSelected = false,
}: ToggleButtonStyleProps) => {
  const colors = toggleButtonColors(theme, color, isSelected, alpha)
  if (isSelected) {
    return {
      backgroundColor: colors.fill,
      color: colors.text,
      borderColor: colors.border,
      '&:hover:not(:disabled)': { backgroundColor: colors.activeFill },
      '&:active:not(:disabled)': { backgroundColor: colors.activeFill },
    }
  }
  return { color: colors.text, borderColor: colors.border }
}
