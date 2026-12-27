import { themeDefault } from '@gild-ui/core/theme'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import type { NumberInputVariant } from '@gild-ui/shared/props/NumberInput'
import type { Theme } from '@gild-ui/shared/theme/themes'
import {
  alpha,
  at,
  state,
  transition,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'
import { namesStates, onState } from '../style/states'
import { variantBorders } from '../TextInput/TextInput.styles'
import { getInputPaper } from '@gild-ui/shared/styles/inputStyles'

type Palette = keyof Theme['palette']

/** The colours of a field: its palette colour, and a text colour that wins for the number. */
export interface NumberInputToneProps {
  color: Palette
  textColor?: keyof Theme['text']
}

/** What the frame reads: the field's resolved props. */
export interface NumberInputRootStyleProps extends NumberInputToneProps {
  variant: NumberInputVariant
  isError: boolean
  isDisabled: boolean
  isFullWidth: boolean
  /** In a FormControl: a block under its label, as wide as it is. */
  isInField: boolean
}

/** What the field the number is typed in reads. */
export interface NumberInputInputStyleProps extends NumberInputToneProps {
  sizeToken: keyof Theme['sizes']
  isCentered: boolean
}

/** What the content before or after the number reads. */
export interface NumberInputContentStyleProps {
  edge: 'start' | 'end'
  sizeToken: keyof Theme['sizes']
}

/** What the column of the stacked step buttons and a side button's divider read: the frame's border. */
export interface NumberInputDividerProps {
  color: Palette
  isError: boolean
  /** The field has the focus: a phone's divider takes the frame's border of the focus. */
  isFocused: boolean
}

/** What a step button reads. */
export interface NumberInputSpinStyleProps extends NumberInputDividerProps {
  isSide: boolean
  isDisabled: boolean
  /** The edge of a side button that a line divides from the field. */
  divider: 'start' | 'end'
}

/** The colour of the number, and of what the frame holds: the text colour, else the palette's. */
const toneOf = (theme: StyleTheme, { color, textColor }: NumberInputToneProps) =>
  textColor ? theme.text[textColor] : theme.palette[color].main

/** The frame's border: `light` at rest, `main` with the focus, the error's in error. */
const bordersOf = (theme: StyleTheme, color: Palette, isError: boolean) => ({
  rest: isError ? theme.palette.error.main : theme.palette[color].light,
  focus: isError ? theme.palette.error.main : theme.palette[color].main,
})

/**
 * Named, so a phone's frame keeps the focus its field tells it of: the engine reads a state only of a
 * style that names it, and the frame's own style names it inside a function.
 */
const frameStates: SharedStyleObject = namesStates('focused')

/**
 * The frame, the visible box around the field: its ground, the borders of its variant (`light` at rest,
 * `main` with the focus, the error's in error), its width and disabled look. The web's frame also sets
 * the font and the colour its content inherits, and its focus look is CSS (`:focus-within`, a ring for
 * the keyboard); a phone's is the `focused` state its field tells it of.
 */
const frame: SharedStyleFunction<StyleTheme, NumberInputRootStyleProps> = ({
  theme,
  color,
  textColor,
  variant,
  isError,
  isDisabled,
  isFullWidth,
  isInField,
}) => {
  const { rest, focus } = bordersOf(theme, color, isError)
  const minWidth = themeDefault(theme, 'inputMinWidth', '12rem')
  return {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: getInputPaper(theme),
    borderColor: rest,
    borderRadius: theme.radii.sq,
    ...variantBorders(theme, variant),
    ...(isFullWidth && { width: '100%' }),
    ...(isDisabled && { opacity: 0.5, pointerEvents: 'none' }),
    web: {
      // In a field it is a block under its label, as wide as it is; out of one it sits in a line.
      display: isFullWidth || isInField ? 'flex' : 'inline-flex',
      ...(isInField && !isFullWidth && { width: 'fit-content' }),
      minWidth,
      ...transition({ property: 'border-color', duration: 150, easing: 'ease' }),
      color: toneOf(theme, { color, textColor }),
      fontFamily: theme.fonts.body,
      lineHeight: theme.lineHeights.base,
      '&:focus-within': { borderColor: focus },
      // The keyboard's ring, on every variant: the borderless ones show no other focus.
      '&:has(:focus-visible)': {
        outlineWidth: '2px',
        outlineStyle: 'solid',
        outlineColor: focus,
        outlineOffset: '2px',
      },
      ...(isDisabled && { cursor: 'not-allowed' }),
    },
    native: {
      minWidth: lengthInPoints(minWidth),
      ...at(state('focused'), { borderColor: focus }),
    },
  }
}

/** The styles of the frame, in the order they are written. */
export const numberInputRootStyles = [frameStates, frame] as const

/**
 * The field the number is typed in: no width of its own (the frame's least width is the field's), the
 * paddings and font size of its size, the number at the start, or centred between side buttons. The
 * web's inherits the frame's colour and font, its placeholder at half of it; a phone's text inherits
 * nothing, so its colour is set here (its placeholder's is a prop).
 */
export const numberInputInputStyles: SharedStyleFunction<
  StyleTheme,
  NumberInputInputStyleProps
> = ({ theme, sizeToken, isCentered, color, textColor }) => {
  const s = theme.sizes[sizeToken]
  return {
    flex: 1,
    minWidth: 0,
    textAlign: isCentered ? 'center' : 'start',
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: theme.space[s.paddingRight],
    fontSize: theme.fontSizes[s.fontSize],
    web: {
      width: 0,
      borderStyle: 'none',
      outlineStyle: 'none',
      backgroundColor: 'transparent',
      color: 'inherit',
      fontFamily: 'inherit',
      lineHeight: 'inherit',
      '&::placeholder': { color: 'inherit', opacity: 0.5 },
      '&:disabled': { cursor: 'not-allowed' },
    },
    native: { color: toneOf(theme, { color, textColor }) },
  }
}

/**
 * The content before or after the number (an icon, a unit, a button): in a row as high as the field,
 * with the room at the frame's edge that the field has on its own side.
 */
export const numberInputContentStyles: SharedStyleFunction<
  StyleTheme,
  NumberInputContentStyleProps
> = ({ theme, edge, sizeToken }) => {
  const s = theme.sizes[sizeToken]
  return {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: theme.space[0.5],
    ...(edge === 'start'
      ? { paddingInlineStart: theme.space[s.paddingLeft] }
      : { paddingInlineEnd: theme.space[s.paddingRight] }),
    web: { display: 'inline-flex', color: 'inherit' },
  }
}

/** A text in the content (a unit such as `px`): in the field's colour, which a phone's text does not inherit. */
export const numberInputContentTextStyles: SharedStyleFunction<
  StyleTheme,
  NumberInputToneProps
> = ({ theme, ...tone }) => ({ color: toneOf(theme, tone) })

/**
 * A line of the frame's border on one edge: the web's takes the frame's colour (`inherit`), which
 * follows its focus; a phone's is given it. A phone has no logical width of a border's side the web
 * has, so each writes its own.
 */
const dividerOf = (
  theme: StyleTheme,
  edge: 'start' | 'end',
  { color, isError, isFocused }: NumberInputDividerProps
): SharedStyleObject => {
  const { rest, focus } = bordersOf(theme, color, isError)
  const width = theme.borderWidths.thin
  return {
    web: {
      ...(edge === 'start' ? { borderInlineStartWidth: width } : { borderInlineEndWidth: width }),
      ...(edge === 'start'
        ? { borderInlineStartStyle: 'solid' }
        : { borderInlineEndStyle: 'solid' }),
      borderColor: 'inherit',
    },
    native: {
      ...(edge === 'start' ? { borderStartWidth: width } : { borderEndWidth: width }),
      borderStyle: 'solid',
      borderColor: isFocused ? focus : rest,
    },
  }
}

/** The column of the stacked step buttons, divided from the field by a line. */
export const numberInputSpinButtonsStyles: SharedStyleFunction<
  StyleTheme,
  NumberInputDividerProps
> = ({ theme, ...divider }) => ({
  flexDirection: 'column',
  ...dividerOf(theme, 'start', divider),
  web: { display: 'flex', ...dividerOf(theme, 'start', divider).web },
})

/** Named, so a phone's pressable reports the pointer over it and the press to the styles. */
const spinStates: SharedStyleObject = namesStates('hovered', 'pressed')

/**
 * A step button: its glyph centred, as high as the field beside it, a half of it each when stacked.
 * A tint of the colour under the pointer and while pressed; faded and still while it is off (at the end
 * of the range). A side button is divided from the field by a line on its inner edge.
 */
const spin: SharedStyleFunction<StyleTheme, NumberInputSpinStyleProps> = ({
  theme,
  isSide,
  isDisabled,
  divider,
  ...border
}) => {
  const tint = alpha(theme.palette[border.color].main, 0.12)
  const line = isSide ? dividerOf(theme, divider, border) : {}
  return {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    // A basis of 0, not a percentage: stacked, the two share the field's height with none of their own,
    // so the field is as high as its input.
    flexGrow: isSide ? 0 : 1,
    flexShrink: isSide ? 0 : 1,
    flexBasis: isSide ? 'auto' : 0,
    ...(!isSide && { minHeight: 0 }),
    minWidth: isSide ? theme.space[5] : theme.icon.lg,
    margin: 0,
    padding: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    cursor: 'pointer',
    ...(!isDisabled && onState('hovered', { backgroundColor: tint })),
    ...(!isDisabled && onState('pressed', { backgroundColor: tint })),
    ...(isDisabled && { opacity: 0.4 }),
    web: {
      appearance: 'none',
      color: 'inherit',
      ...(isDisabled && { cursor: 'default' }),
      ...line.web,
    },
    native: line.native,
  }
}

/** The styles of a step button, in the order they are written. */
export const numberInputSpinStyles = [spinStates, spin] as const

/** The glyph of a step button: in the frame's colour on the web, which it inherits. */
export const numberInputGlyphStyles: SharedStyleObject = { web: { color: 'inherit' } }
