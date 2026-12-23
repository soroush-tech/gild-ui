import { transition } from '@umber-style/motion'
import { get } from '@soroush.tech/styled-system'
import { themeDefault, type PaletteColor } from '@gild-ui/core/theme'
import { createShouldForwardProp } from './shouldForwardProp'
import type { StyleTheme, Theme } from '../theme/themes'

// What Checkbox, Radio and Switch share: a native input no one sees, an icon box, a label, and the
// color of the control.

/**
 * The native input of a checkbox, a radio or a switch: in the markup for the form, the keyboard and
 * the screen reader, and not seen.
 */
export const selectionInputStyles = {
  position: 'absolute',
  width: 0,
  height: 0,
  opacity: 0,
  margin: 0,
  padding: 0,
  pointerEvents: 'none',
} as const

/** The icon box takes its size to draw with, and gives it no element. */
export const selectionIconShouldForwardProp = createShouldForwardProp(['size'])

/** The box the icon of a checkbox or a radio is drawn in: a glyph of `theme.icon[size]`, square. */
export const selectionIconStyles = ({
  theme,
  size = themeDefault(theme, 'size', 'md'),
}: {
  theme: StyleTheme
  size?: keyof Theme['sizes']
}) => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  fontSize: theme.icon[size],
  // 0 (not 1) so the inline SVG's line box can't inflate the wrapper height -
  // keeps it square so the focus outline sits evenly on all sides.
  lineHeight: 0,
  ...transition({ property: 'color', duration: 150, easing: 'ease' }),
})

/** The label takes its text color to draw with, and gives it no element. */
export const selectionLabelShouldForwardProp = createShouldForwardProp(['textColor'])

/** The label text: the control's color, unless the field has a text color of its own. */
export const selectionLabelStyles = ({
  theme,
  textColor,
}: {
  theme: StyleTheme
  textColor?: keyof Theme['text']
}) => (textColor ? { color: get(theme, `text.${textColor}`) } : {})

/**
 * The color of a control: the neutral color is the label's grey (`theme.text.secondary`), the others
 * the palette's `main`. No color is the theme's `neutralColor`, else `'default'`.
 */
export const selectionColor = (
  theme: Pick<Theme, 'defaults' | 'text' | 'palette'>,
  color?: PaletteColor
): string => {
  const resolved = color ?? themeDefault(theme, 'neutralColor', 'default')
  return resolved === 'default' ? theme.text.secondary : theme.palette[resolved].main
}

/** The root's color, which its icon and its label take. */
export const selectionColorStyles = ({
  theme,
  color,
}: {
  theme: StyleTheme
  color?: PaletteColor
}) => ({
  color: selectionColor(theme, color),
})
