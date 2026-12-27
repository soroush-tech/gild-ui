import { themeDefault } from '@gild-ui/core/theme'
import type {
  TextInputColor,
  TextInputSize,
  TextInputTextColor,
  TextInputVariant,
} from '@gild-ui/shared/props/TextInput'
import {
  at,
  state,
  transition,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'
import { getInputPaper } from '@gild-ui/shared/styles/inputStyles'

/** What the styles of the frame read: the field's resolved props. */
export interface TextInputFrameProps {
  color: TextInputColor
  textColor?: TextInputTextColor
  variant: TextInputVariant
  error?: boolean
  disabled?: boolean
  fullWidth?: boolean
  borderRadius?: keyof StyleTheme['radii']
}

/** What the styles of the field read. */
export interface TextInputFieldProps {
  size: TextInputSize
  color: TextInputColor
  textColor?: TextInputTextColor
  /** Whether the field holds many lines: a `textarea` on the web. */
  isTextarea?: boolean
}

type FrameStyle = SharedStyleFunction<StyleTheme, TextInputFrameProps>
type FieldStyle = SharedStyleFunction<StyleTheme, TextInputFieldProps>

/**
 * A length of the theme's defaults in a phone's points: a theme's `'200px'` or `'12rem'` reaches a phone
 * as a number already, the engine converts it; a written one (`'12rem'`, the fallback) is 16 to a `rem`.
 */
const points = (length: string | number) => {
  const written = String(length)
  return Number.parseFloat(written) * (written.endsWith('rem') ? 16 : 1)
}

/**
 * Named, so a phone's frame keeps the focus its field tells it of: the engine reads a state only of a
 * style that names it, and the frame's own style names it inside a function.
 */
const focusedState: SharedStyleObject = at(state('focused'), {})

/** The borders of each variant, written so both platforms draw them: every side, then the bottom. */
export const variantBorders = (theme: StyleTheme, variant: TextInputVariant): SharedStyleObject => {
  if (variant === 'outlined') return { borderWidth: theme.borderWidths.thin, borderStyle: 'solid' }
  if (variant === 'underline')
    return { borderWidth: 0, borderBottomWidth: theme.borderWidths.thin, borderStyle: 'solid' }
  return { borderWidth: 0 }
}

/**
 * The frame, the visible box around the field: its ground, the borders of its variant in the field's
 * color (`light` at rest, `main` with the focus, the error's in error), its radius, width and disabled
 * look. The web's frame also sets the font and the color the field inherits, and its focus look is CSS
 * (`:focus-within`, a ring for the keyboard); a phone's is the `focused` state its field tells it of.
 */
const textInputFrame: FrameStyle = ({
  theme,
  color,
  textColor,
  variant,
  error,
  disabled,
  fullWidth,
  borderRadius,
}) => {
  const rest = error ? theme.palette.error.main : theme.palette[color].light
  const focus = error ? theme.palette.error.main : theme.palette[color].main
  const minWidth = themeDefault(theme, 'inputMinWidth', '12rem')
  const hasRadius = (variant === 'default' || variant === 'outlined') && borderRadius !== undefined
  return {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: getInputPaper(theme),
    borderColor: rest,
    borderRadius: theme.radii[hasRadius ? borderRadius : 'sq'],
    ...variantBorders(theme, variant),
    ...(fullWidth && { width: '100%' }),
    ...(disabled && { opacity: 0.5 }),
    web: {
      display: fullWidth ? 'flex' : 'inline-flex',
      minWidth,
      ...transition({ property: 'border-color', duration: 150, easing: 'ease' }),
      color: textColor ? theme.text[textColor] : theme.palette[color].main,
      fontFamily: theme.fonts.body,
      fontSize: theme.fontSizes[1],
      lineHeight: theme.lineHeights.base,
      '&:focus-within': { borderColor: focus },
      // The keyboard's ring, on every variant: the borderless ones show no other focus.
      '&:has(:focus-visible)': {
        outlineWidth: '2px',
        outlineStyle: 'solid',
        outlineColor: focus,
        outlineOffset: '2px',
      },
      ...(disabled && { cursor: 'not-allowed', pointerEvents: 'none' }),
    },
    native: {
      minWidth: points(minWidth),
      ...at(state('focused'), { borderColor: focus }),
    },
  }
}

/** The styles of the frame, in the order they are written. */
export const textInputFrameStyles = [focusedState, textInputFrame] as const

/**
 * The field the user types in: borderless and transparent in its frame, the paddings and font size of
 * its size. The web's inherits the frame's color and font, its placeholder at half of it; a phone's
 * text inherits nothing, so its color is set here (its placeholder's is a prop).
 */
const textInputField: FieldStyle = ({ theme, size, color, textColor, isTextarea }) => {
  const s = theme.sizes[size]
  return {
    flex: 1,
    minWidth: 0,
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: theme.space[s.paddingRight],
    fontSize: theme.fontSizes[s.fontSize],
    web: {
      width: '100%',
      borderStyle: 'none',
      outlineStyle: 'none',
      backgroundColor: 'transparent',
      color: 'inherit',
      fontFamily: 'inherit',
      lineHeight: 'inherit',
      '&::placeholder': { color: 'inherit', opacity: 0.5 },
      '&:disabled': { cursor: 'not-allowed' },
      ...(isTextarea && { resize: 'none', overflow: 'auto' }),
    },
    native: { color: textColor ? theme.text[textColor] : theme.palette[color].main },
  }
}

/** The styles of the field. */
export const textInputFieldStyles = [textInputField] as const
