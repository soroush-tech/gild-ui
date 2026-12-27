import { keep } from '@umber-style/rtl'
import { themeDefault } from '@gild-ui/core/theme'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { TOUCH_TARGET } from '@gild-ui/shared/hybrid/touch'
import type { AutocompleteVariant } from '@gild-ui/shared/props/Autocomplete'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { elevationStyle } from '../base/elevation'
import {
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

/** The colour of the field's text, and of what the frame holds: the text colour, else the palette's. */
export interface AutocompleteToneProps {
  color: keyof Theme['palette']
  textColor?: keyof Theme['text']
}

/** What the frame's styles read: the field's resolved props. */
export interface AutocompleteRootStyleProps extends AutocompleteToneProps {
  borderRadius?: keyof Theme['radii']
  variant: AutocompleteVariant
  isError: boolean
  isDisabled: boolean
  isFullWidth: boolean
  isInField: boolean
}

/** What the field's styles read. */
export interface AutocompleteInputStyleProps extends AutocompleteToneProps {
  sizeToken: keyof Theme['sizes']
}

/** Where the list was placed, which a phone styles (the web writes `top` and `left` on the element), and its least width. */
export interface AutocompletePlaced {
  top: number | null
  left: number | null
  /** The field's width: the list is as wide at the least. */
  minWidth: number
}

/** What the surface of the list reads. */
export interface AutocompletePopupStyleProps {
  layer: keyof Theme['zOrder']
  borderRadius?: keyof Theme['radii']
  bg?: keyof Theme['background']
  placed: AutocompletePlaced | null
}

/** What an option reads. */
export interface AutocompleteOptionStyleProps {
  isHighlighted: boolean
  isSelected: boolean
}

/** The colour of the text: the text colour, else the palette's `main`. */
export const autocompleteTone = (
  theme: Pick<Theme, 'text' | 'palette'>,
  { color, textColor }: AutocompleteToneProps
) => (textColor ? theme.text[textColor] : theme.palette[color].main)

/**
 * Named, so a phone's frame keeps the focus its field tells it of: the engine reads a state only of a
 * style that names it, and the frame's own style names it inside a function.
 */
const frameStates: SharedStyleObject = namesStates('focused')

/**
 * The frame, the visible box around the chips, the field and its controls: a row that wraps, its
 * ground, the borders of its variant (`light` at rest, `main` with the focus, the error's in error), its
 * corners (only the `default` and `outlined` frames), its width and disabled look. The web's frame sits
 * in a line out of a field, sets the font and the colour its content inherits, and its focus look is CSS
 * (`:focus-within`, a ring for the keyboard); a phone's is the `focused` state its field tells it of.
 */
const frame: SharedStyleFunction<StyleTheme, AutocompleteRootStyleProps> = ({
  theme,
  color,
  textColor,
  borderRadius,
  variant,
  isError,
  isDisabled,
  isFullWidth,
  isInField,
}) => {
  const rest = isError ? theme.palette.error.main : theme.palette[color].light
  const focus = isError ? theme.palette.error.main : theme.palette[color].main
  const minWidth = themeDefault(theme, 'inputMinWidth', '12rem')
  const hasCorners = (variant === 'default' || variant === 'outlined') && borderRadius !== undefined
  return {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.space[1],
    boxSizing: 'border-box',
    backgroundColor: getInputPaper(theme),
    borderColor: rest,
    ...variantBorders(theme, variant),
    ...(hasCorners && { borderRadius: theme.radii[borderRadius] }),
    ...(isFullWidth && { width: '100%' }),
    ...(isDisabled && { opacity: 0.5, pointerEvents: 'none' }),
    web: {
      display: isFullWidth || isInField ? 'flex' : 'inline-flex',
      ...(isInField && !isFullWidth && { width: 'fit-content' }),
      minWidth,
      ...transition({ property: 'border-color', duration: 150, easing: 'ease' }),
      color: autocompleteTone(theme, { color, textColor }),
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
      ...(!isFullWidth && { alignSelf: 'flex-start' }),
      ...at(state('focused'), { borderColor: focus }),
    },
  }
}

/** The styles of the frame, in the order they are written. */
export const autocompleteRootStyles = [frameStates, frame] as const

/**
 * The chips of a multiple field. On the web they sit in the frame's own row (`display: contents`), each
 * a step from the one before, so the field's size is the input's; a phone has no such box, and they are
 * a row of their own that wraps, a step from the frame's start edge.
 */
export const autocompleteTagsStyles: SharedStyleFunction<StyleTheme, object> = ({ theme }) => ({
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: theme.space[1],
  paddingInlineStart: theme.space[1],
  web: { display: 'contents', '& > *': { marginInlineStart: theme.space[1] } },
})

/**
 * The field the text is typed in: no width of its own (or its size would widen the frame past its least
 * width), growing into the row from a basis of 6rem, the paddings and font size of its size. The web's
 * inherits the frame's colour and font, its placeholder at half of it; a phone's text inherits nothing,
 * so its colour is set here (its placeholder's is a prop).
 */
export const autocompleteInputStyles: SharedStyleFunction<
  StyleTheme,
  AutocompleteInputStyleProps
> = ({ theme, sizeToken, ...tone }) => {
  const s = theme.sizes[sizeToken]
  return {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
    paddingTop: theme.space[s.paddingTop],
    paddingBottom: theme.space[s.paddingBottom],
    paddingLeft: theme.space[s.paddingLeft],
    paddingRight: theme.space[s.paddingRight],
    fontSize: theme.fontSizes[s.fontSize],
    web: {
      flexBasis: '6rem',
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
    native: { flexBasis: 96, color: autocompleteTone(theme, tone) },
  }
}

/** Named, so a phone's pressable reports the pointer over it and the press to the styles. */
const indicatorStates: SharedStyleObject = namesStates('hovered', 'pressed')

/**
 * The clear control and the arrow that opens the list: a round button of the icon's size, clearer under
 * the pointer and while pressed. On a phone each is a fingertip wide - a box round its glyph that draws
 * nothing, so the two side by side never take each other's presses - and its `hitSlop` makes it one tall.
 */
const indicator: SharedStyleFunction<StyleTheme, object> = ({ theme }) => ({
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: theme.icon.lg,
  height: theme.icon.lg,
  margin: 0,
  padding: 0,
  borderRadius: 999,
  opacity: 0.8,
  ...onState('hovered', { opacity: 1 }),
  ...onState('pressed', { opacity: 1 }),
  web: {
    appearance: 'none',
    display: 'inline-grid',
    placeItems: 'center',
    borderStyle: 'none',
    backgroundColor: 'transparent',
    color: 'inherit',
    cursor: 'pointer',
  },
  native: { width: TOUCH_TARGET },
})

/** The styles of a control of the field, in the order they are written. */
export const autocompleteIndicatorStyles = [indicatorStates, indicator] as const

/**
 * The surface of the list, on its layer, with its corners (the theme's `surfaceRadius` by default) and
 * ground, at least as wide as the field. On the web it is fixed in the window and placed by `left` in
 * the window's pixels (which the right-to-left plugin leaves, `keep`), hidden until placed, the type of
 * its text inherited. On a phone it is absolute in its layer, placed from the style, see-through until
 * placed.
 */
const popup: SharedStyleFunction<StyleTheme, AutocompletePopupStyleProps> = ({
  theme,
  layer,
  borderRadius,
  bg,
  placed,
}) => ({
  zIndex: theme.zOrder[layer],
  boxSizing: 'border-box',
  borderRadius: theme.radii[borderRadius ?? themeDefault(theme, 'surfaceRadius', 'sq')],
  backgroundColor: theme.background[bg ?? 'modal'],
  ...(placed !== null && { minWidth: placed.minWidth }),
  // It cuts off the list on the web. A phone's draws the shadow, so it does not (iOS draws no shadow
  // outside a view that clips): the list cuts itself off to the same corners.
  web: {
    overflow: 'hidden',
    position: 'fixed',
    top: 0,
    left: keep(0),
    ...(placed === null && { visibility: 'hidden' }),
    color: theme.text.initial,
    fontFamily: theme.fonts.body,
    fontSize: theme.fontSizes[1],
  },
  native: {
    position: 'absolute',
    ...(placed === null ? { opacity: 0 } : { top: placed.top, left: placed.left }),
  },
})

/** The surface's shadow: the theme's eighth, the platform's on a phone. */
const popupShadow: SharedStyleFunction<StyleTheme, object> = ({ theme }) => elevationStyle(theme, 8)

/** The styles of the list's surface, in the order they are written. */
export const autocompletePopupStyles = [popup, popupShadow] as const

/** What the list is drawn from: the corners of the popup around it, which a phone cuts it off to. */
export interface AutocompleteListboxStyleProps {
  borderRadius?: keyof Theme['radii']
}

/**
 * The list itself, which scrolls past 16rem (256 points on a phone), no taller than its options. On a
 * phone it is cut off to the popup's corners, which the popup, drawing the shadow, does not do.
 */
export const autocompleteListboxStyles: SharedStyleFunction<
  StyleTheme,
  AutocompleteListboxStyleProps
> = ({ theme, borderRadius }) => ({
  flexGrow: 0,
  web: { maxHeight: '16rem' },
  native: {
    maxHeight: 256,
    overflow: 'hidden',
    borderRadius: theme.radii[borderRadius ?? themeDefault(theme, 'surfaceRadius', 'sq')],
  },
})

/** The heading of a group: semi-bold, in the secondary text colour. */
export const autocompleteGroupLabelStyles: SharedStyleFunction<StyleTheme, object> = ({
  theme,
}) => ({
  paddingTop: theme.space[1],
  paddingBottom: theme.space[1],
  paddingLeft: theme.space[2],
  paddingRight: theme.space[2],
  fontWeight: theme.fontWeights.semiBold,
  color: theme.text.secondary,
  web: { display: 'block' },
})

/** Named, so a phone's pressable reports the pointer over it and the press to the styles. */
const optionStates: SharedStyleObject = namesStates('pressed')

/**
 * An option: shaded while highlighted (the keys walked to it, or the pointer is over it) and while
 * pressed. Chosen, its text is semi-bold: the web's inherits it from the row; a phone's text inherits
 * nothing, and is given it by a scope.
 */
const option: SharedStyleFunction<StyleTheme, AutocompleteOptionStyleProps> = ({
  theme,
  isHighlighted,
  isSelected,
}) => ({
  paddingTop: theme.space[1],
  paddingBottom: theme.space[1],
  paddingLeft: theme.space[2],
  paddingRight: theme.space[2],
  ...(isHighlighted && { backgroundColor: theme.background.secondary }),
  ...onState('pressed', { backgroundColor: theme.background.secondary }),
  web: { cursor: 'pointer', ...(isSelected && { fontWeight: theme.fontWeights.semiBold }) },
})

/** The styles of an option, in the order they are written. */
export const autocompleteOptionStyles = [optionStates, option] as const

/** The row that says the list is loading, or that nothing matches. */
export const autocompleteStatusStyles: SharedStyleFunction<StyleTheme, object> = ({ theme }) => ({
  paddingTop: theme.space[1],
  paddingBottom: theme.space[1],
  paddingLeft: theme.space[2],
  paddingRight: theme.space[2],
  color: theme.text.secondary,
  web: { display: 'block' },
})
