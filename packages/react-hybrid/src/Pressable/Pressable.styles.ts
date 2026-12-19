import { themeDefault } from '@gild-ui/core/theme'
import type { PressableColor, PressableFeedback } from '@gild-ui/shared/props/Pressable'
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
import { focusRing, namesStates, onState } from '../style/states'

/** What the styles of Pressable read: the values the component resolved. */
export interface PressableStyleProps {
  feedback: PressableFeedback
  color: PressableColor
  activeOpacity: number
  isDisabled: boolean
}

type PressableStyle = SharedStyleFunction<StyleTheme, PressableStyleProps>

/**
 * No look of its own: whatever it wraps lays out as it would unwrapped. The web strips a button's
 * chrome and lays its content out in a row, inline; a phone's pressable has no chrome and lays it out
 * as a view does. The space, layout and border props run last, so they win.
 */
const pressableBase: SharedStyleObject = {
  margin: 0,
  padding: 0,
  borderWidth: 0,
  borderRadius: 0,
  backgroundColor: 'transparent',
  cursor: 'pointer',
  userSelect: 'none',
  ...transitions([
    transition({ property: 'background-color', duration: 150, easing: 'ease' }),
    transition({ property: 'opacity', duration: 150, easing: 'ease' }),
  ]),
  // A phone tells the styles of the press and keeps the focus only when an object style names them.
  ...namesStates('pressed', 'focused'),
  web: {
    appearance: 'none',
    color: 'inherit',
    font: 'inherit',
    textAlign: 'inherit',
    // A button has none; an anchor (`href`) has one.
    textDecorationLine: 'none',
    display: 'inline-flex',
    ...at(state('disabled'), { cursor: 'not-allowed' }),
  },
}

/** The look while it is pressed, none while it is disabled: the content dims, or the surface tints. */
const pressableFeedback: PressableStyle = ({
  theme,
  feedback,
  color,
  activeOpacity,
  isDisabled,
}) => {
  if (isDisabled || feedback === 'none') return null
  if (feedback === 'opacity') return onState('pressed', { opacity: activeOpacity })
  return onState('pressed', { backgroundColor: alpha(theme.palette[color].main, 0.125) })
}

/** The keyboard's focus ring, in the theme's colour. */
const pressableFocus: PressableStyle = ({ theme }) =>
  focusRing(theme.palette[themeDefault(theme, 'color', 'primary')].main, 2)

/** The styles of the root, in the order they are written. */
export const pressableStyles = [pressableBase, pressableFeedback, pressableFocus] as const
