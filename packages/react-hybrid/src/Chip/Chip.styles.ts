import { themeDefault } from '@gild-ui/core/theme'
import type { ChipColor, ChipShape, ChipSize, ChipVariant } from '@gild-ui/shared/props/Chip'
import type { Theme } from '@gild-ui/shared/theme/themes'
import {
  alpha,
  multiply,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'
import { focusRing, namesStates, onState } from '../style/states'

/** What the styles of the root read: the look the component resolved. */
export interface ChipStyleProps {
  variant: ChipVariant
  color: ChipColor
  size: ChipSize
  shape: ChipShape
  borderRadius?: keyof Theme['radii']
  isDisabled: boolean
}

type ChipStyle = SharedStyleFunction<StyleTheme, ChipStyleProps>

/** The line of an outlined chip; a text chip keeps the box with a line it does not draw, so the two are one size. */
const lineOf = (theme: StyleTheme, variant: ChipVariant, color: ChipColor) => {
  if (variant === 'text') return 'transparent'
  return color === 'default' ? theme.border.default : theme.palette[color].main
}

/**
 * The text of a chip: the contrast text of its colour filled; else its colour's `main`, or the theme's
 * text with no colour.
 */
export const chipTone = (
  theme: Pick<Theme, 'palette' | 'text'>,
  variant: ChipVariant,
  color: ChipColor
): string => {
  if (variant === 'contained') return theme.palette[color].contrastText
  return color === 'default' ? theme.text.initial : theme.palette[color].main
}

/** The radius of a shape: none, a full round (the height as its ends' radius), or the theme's. */
const radiusOf = (theme: StyleTheme, shape: ChipShape, borderRadius?: keyof Theme['radii']) => {
  if (shape === 'square') return 0
  if (shape === 'pill') return 9999
  return theme.radii[borderRadius ?? themeDefault(theme, 'borderRadius', 'md')]
}

/**
 * The root: a row of the body and the delete control, the size of its content (`inline-flex` on the
 * web), in the chip's colours. On the web it sets the type its texts inherit; a phone's take it from the
 * chip's `TextScope`. Disabled, it is half opaque and takes no pointer.
 */
export const chipRootStyles: ChipStyle = ({
  theme,
  variant,
  color,
  size,
  shape,
  borderRadius,
  isDisabled,
}) => {
  const { paddingTop, paddingBottom, paddingLeft, paddingRight, fontSize } = theme.sizes[size]
  return {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '100%',
    borderRadius: radiusOf(theme, shape, borderRadius),
    paddingTop: theme.space[paddingTop],
    paddingBottom: theme.space[paddingBottom],
    paddingLeft: theme.space[paddingLeft],
    paddingRight: theme.space[paddingRight],
    gap: theme.space[1],
    // Every variant has the same thin border - a filled chip's is its fill - so a chip that turns
    // filled when selected keeps its size.
    borderWidth: theme.borderWidths.thin,
    borderStyle: 'solid',
    ...(variant === 'contained'
      ? { backgroundColor: theme.palette[color].main, borderColor: theme.palette[color].main }
      : { backgroundColor: 'transparent', borderColor: lineOf(theme, variant, color) }),
    ...(isDisabled && { opacity: 0.5, pointerEvents: 'none' }),
    web: {
      display: 'inline-flex',
      boxSizing: 'border-box',
      color: chipTone(theme, variant, color),
      fontSize: theme.fontSizes[fontSize],
      lineHeight: theme.lineHeights.base,
      fontFamily: theme.fonts.body,
    },
    // The web's `inline-flex` is the size of its content: a phone's view stretches across a column.
    native: { alignSelf: 'flex-start' },
  }
}

/** What the styles of the body read. */
export interface ChipBodyStyleProps {
  isClickable: boolean
}

/** The body's reset on the web: a button or a span of no look of its own. */
const bodyReset: SharedStyleObject = {
  flexDirection: 'row',
  alignItems: 'center',
  minWidth: 0,
  flexShrink: 1,
  ...namesStates('focused'),
  web: {
    display: 'inline-flex',
    margin: 0,
    padding: 0,
    borderWidth: 0,
    background: 'none',
    color: 'inherit',
    font: 'inherit',
    borderRadius: 'inherit',
  },
}

/** The body: what is pressed, the room between its parts, the keyboard's ring, a pointer when clickable. */
const bodyLook: SharedStyleFunction<StyleTheme, ChipBodyStyleProps> = ({ theme, isClickable }) => ({
  gap: theme.space[1],
  ...focusRing(theme.palette.primary.main, theme.borderWidths.thin),
  ...(isClickable && { cursor: 'pointer' }),
})

/** The styles of the body, in the order they are written. */
export const chipBodyStyles = [bodyReset, bodyLook] as const

/** The label: one line, cut with an ellipsis (`lines`), shrinking first. */
export const chipLabelStyles: SharedStyleObject = { flexShrink: 1 }

/** The icon before the label. */
export const chipIconStyles: SharedStyleObject = { flexShrink: 0, web: { display: 'inline-flex' } }

/** What the styles of the avatar read: the chip's size. */
export interface ChipAvatarStyleProps {
  chipSize: ChipSize
}

/** The avatar before the label, drawn a quarter of the text's size into the padding. */
export const chipAvatarStyles: SharedStyleFunction<StyleTheme, ChipAvatarStyleProps> = ({
  theme,
  chipSize,
}) => ({
  flexShrink: 0,
  marginInlineStart: multiply(theme.fontSizes[theme.sizes[chipSize].fontSize], -0.25),
  web: { display: 'inline-flex' },
})

/** The delete control's look at rest: a round button of no look of its own, dimmed. */
const deleteBase: SharedStyleObject = {
  flexShrink: 0,
  alignItems: 'center',
  justifyContent: 'center',
  opacity: 0.7,
  cursor: 'pointer',
  ...onState('pressed', { opacity: 1 }),
  ...namesStates('hovered', 'focused'),
  web: {
    display: 'inline-flex',
    margin: 0,
    padding: 0,
    borderWidth: 0,
    borderRadius: '50%',
    background: 'none',
    color: 'inherit',
  },
  native: { borderRadius: 9999 },
}

/** The delete control under the pointer and with the keyboard's focus. */
const deleteStates: SharedStyleFunction<StyleTheme, object> = ({ theme }) => ({
  ...onState('hovered', { opacity: 1, backgroundColor: alpha(theme.text.initial, 0.12) }),
  ...focusRing(theme.palette.primary.main, 0),
})

/** The styles of the delete control, in the order they are written. */
export const chipDeleteStyles = [deleteBase, deleteStates] as const
