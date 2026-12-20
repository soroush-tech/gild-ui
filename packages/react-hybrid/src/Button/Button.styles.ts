import { themeDefault } from '@gild-ui/core/theme'
import type {
  ButtonColor,
  ButtonShape,
  ButtonSize,
  ButtonVariant,
} from '@gild-ui/shared/props/Button'
import type { ButtonGroupItem } from '@gild-ui/shared/props/ButtonGroup'
import {
  alpha,
  at,
  state,
  transition,
  transitions,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'
import { buttonGroupItemStyles } from '../ButtonGroup/ButtonGroup.styles'
import { focusRing, namesStates, onState } from '../style/states'

/** What the styles of the root read: the values the component resolved. */
export interface ButtonStyleProps {
  variant: ButtonVariant
  color: ButtonColor
  size: ButtonSize
  shape: ButtonShape
  fullWidth: boolean
  disabled: boolean
  groupItem: ButtonGroupItem | null
}

type ButtonStyle = SharedStyleFunction<StyleTheme, ButtonStyleProps>

/**
 * Its content in a row, centred. The web strips a button's chrome (and an anchor's line) and writes
 * the text's case, family and line on the root, which its texts and icons inherit; a phone's text takes
 * them from the label. Disabled, it is half seen.
 */
const buttonBase: SharedStyleObject = {
  position: 'relative',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  ...transitions(
    ['background-color', 'color', 'border-color', 'opacity'].map((property) =>
      transition({ property, duration: 150, easing: 'ease' })
    )
  ),
  // A phone tells the styles of the pointer, the press and the focus only when an object style names them.
  ...namesStates('hovered', 'pressed', 'focused'),
  ...onState('disabled', { opacity: 0.5 }),
  web: {
    appearance: 'none',
    display: 'inline-flex',
    fontFamily: 'inherit',
    textTransform: 'uppercase',
    textDecorationLine: 'none',
    // A multiplier on the web; a phone reads a line height in points.
    lineHeight: 1,
    ...at(state('disabled'), { cursor: 'not-allowed' }),
  },
}

/** The padding of its size, and its text size (the label's on a phone). */
const buttonSize: ButtonStyle = ({ theme, size }) => {
  const { paddingTop, paddingBottom, paddingLeft, paddingRight, fontSize } = theme.sizes[size]
  return {
    paddingTop: theme.space[paddingTop],
    paddingBottom: theme.space[paddingBottom],
    paddingLeft: theme.space[paddingLeft],
    paddingRight: theme.space[paddingRight],
    web: { fontSize: theme.fontSizes[fontSize] },
  }
}

/**
 * The look of its variant in its colour: filled (`contained`), stroked (`outlined`) or ghost, and the
 * fill under the pointer and while pressed, none while disabled. A transparent border keeps `contained`
 * the size of `outlined`.
 */
const buttonVariant: ButtonStyle = ({ theme, variant, color, disabled }) => {
  const { main, dark, contrastText } = theme.palette[color]
  const isContained = variant === 'contained'
  const hovered = isContained ? dark : alpha(main, 0.08)
  const pressed = isContained ? dark : alpha(main, 0.125)
  return {
    backgroundColor: isContained ? main : 'transparent',
    borderWidth: theme.borderWidths.thin,
    borderStyle: 'solid',
    borderColor: variant === 'outlined' ? main : 'transparent',
    web: { color: isContained ? contrastText : main },
    ...(!disabled && {
      ...onState('hovered', { backgroundColor: hovered }),
      ...onState('pressed', { backgroundColor: pressed }),
    }),
  }
}

// square -> 0  /  rounded -> themeDefault(theme, 'borderRadius', 'md')  /  pill -> a radius no button reaches
const buttonShape: ButtonStyle = ({ theme, shape }) => {
  if (shape === 'pill') return { borderRadius: 9999 }
  if (shape === 'rounded')
    return { borderRadius: theme.radii[themeDefault(theme, 'borderRadius', 'md')] }
  return { borderRadius: 0 }
}

const buttonFullWidth: ButtonStyle = ({ fullWidth }) => (fullWidth ? { width: '100%' } : null)

/** The keyboard's focus ring, in the theme's colour. */
const buttonFocus: ButtonStyle = ({ theme }) =>
  focusRing(theme.palette[themeDefault(theme, 'color', 'primary')].main, 2)

/** The styles of the root, in the order they are written: its place in a group last. */
export const buttonStyles = [
  buttonBase,
  buttonSize,
  buttonVariant,
  buttonShape,
  buttonFullWidth,
  buttonFocus,
  buttonGroupItemStyles as ButtonStyle,
] as const

/** What the styles of the label read. */
export interface ButtonLabelStyleProps {
  size: ButtonSize
  invisible: boolean
}

/**
 * The label: on the web it lays out as the root does and inherits its text; a phone's text takes its
 * size and case here (its colour is the root's `ColorScope`). Hidden while a centred loading indicator
 * shows, and kept for the screen reader, so the button keeps its name.
 */
export const buttonLabelStyles: SharedStyleFunction<StyleTheme, ButtonLabelStyleProps> = ({
  theme,
  size,
  invisible,
}) => ({
  ...(invisible && { opacity: 0 }),
  web: { display: 'inherit', alignItems: 'inherit', justifyContent: 'inherit' },
  native: { fontSize: theme.fontSizes[theme.sizes[size].fontSize], textTransform: 'uppercase' },
})

/** An icon before or after the label. */
export const buttonIconStyles: SharedStyleObject = {
  alignItems: 'center',
  flexShrink: 0,
  web: { display: 'inline-flex', fontSize: 'inherit', lineHeight: 'inherit' },
}

/** The loading indicator in the centre, over the label. */
export const buttonLoaderStyles: SharedStyleObject = {
  position: 'absolute',
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  alignItems: 'center',
  justifyContent: 'center',
  web: { display: 'flex' },
}
