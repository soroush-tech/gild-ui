import type { CheckboxColor, CheckboxSize } from '@gild-ui/shared/props/Checkbox'
import { selectionColor } from '@gild-ui/shared/styles/selectionControl'
import type { StyleTheme as SharedStyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import {
  transition,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'

// The styles of Checkbox, which Radio and Switch share: the root (a row of the drawing and the label),
// the box the drawing is in, and the label. What the web alone draws is its `web` part: the display, the
// cursor, the color its custom icons inherit, the selectors that show the drawing of the input's state,
// and the keyboard's ring.

/** What the root's styles read: the control's resolved props. */
export interface ControlRootStyleProps {
  color?: CheckboxColor
  disabled?: boolean
  fullWidth?: boolean
}

/** What the styles of the box of the drawing read. */
export interface ControlIconStyleProps {
  size: CheckboxSize
}

/** What the label's styles read: the field's text color, else the control's color. */
export interface ControlLabelStyleProps {
  color?: CheckboxColor
  textColor?: keyof Theme['text']
}

/** The color of a control: the label's grey for the neutral color, else the palette's `main`. */
export const controlTone = (theme: StyleTheme, color: CheckboxColor | undefined): string =>
  selectionColor(theme as unknown as SharedStyleTheme, color)

const hidden = { display: 'none' } as const

/**
 * The root of a control: its drawing and its label in a row, dimmed when disabled. On the web it sits in
 * a line (a block with `fullWidth`), takes the control's color (which its custom icons inherit) and draws
 * the keyboard's ring around the box of its drawing; a phone's sits at the start of its column, or
 * stretches across it with `fullWidth`.
 */
export const controlRootStyles = (
  focusRadius: number | string
): SharedStyleFunction<StyleTheme, ControlRootStyleProps> =>
  function controlRoot({ theme, color, disabled, fullWidth }): SharedStyleObject {
    return {
      flexDirection: 'row',
      alignItems: 'center',
      position: 'relative',
      gap: theme.space[1],
      userSelect: 'none',
      ...(disabled && { opacity: 0.5 }),
      native: { alignSelf: fullWidth ? 'stretch' : 'flex-start' },
      web: {
        display: fullWidth ? 'flex' : 'inline-flex',
        ...(fullWidth && { width: '100%' }),
        cursor: disabled ? 'not-allowed' : 'pointer',
        color: controlTone(theme, color),
        '&:has(input:focus-visible) > span:first-of-type': {
          outlineWidth: 2,
          outlineStyle: 'solid',
          outlineColor: theme.palette.primary.main,
          outlineOffset: 2,
          borderRadius: focusRadius,
        },
      },
    }
  }

/**
 * The web's selectors that show the drawing of the input's state (by the classes of
 * `checkboxIconClasses`): indeterminate wins over checked.
 */
export const checkboxMarkRules: SharedStyleObject = {
  web: {
    '& input:not(:checked):not(:indeterminate) ~ span > .cb-checked': hidden,
    '& input:not(:checked):not(:indeterminate) ~ span > .cb-indeterminate': hidden,
    '& input:checked:not(:indeterminate) ~ span > .cb-unchecked': hidden,
    '& input:checked:not(:indeterminate) ~ span > .cb-indeterminate': hidden,
    '& input:indeterminate ~ span > .cb-unchecked': hidden,
    '& input:indeterminate ~ span > .cb-checked': hidden,
  },
}

/**
 * The box the drawing is in: `theme.icon[size]`, square, its drawing centred. On the web it also sets the
 * font size a custom icon of `1em` takes, and eases its color.
 */
export const controlIconStyles: SharedStyleFunction<StyleTheme, ControlIconStyleProps> = ({
  theme,
  size,
}) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: theme.icon[size],
  height: theme.icon[size],
  web: {
    fontSize: theme.icon[size],
    lineHeight: 0,
    ...transition({ property: 'color', duration: 150, easing: 'ease' }),
  },
})

/** The label: the field's text color, else the control's (a phone's text inherits none). */
export const controlLabelStyles: SharedStyleFunction<StyleTheme, ControlLabelStyleProps> = ({
  theme,
  color,
  textColor,
}) => ({ color: textColor ? theme.text[textColor] : controlTone(theme, color) })
