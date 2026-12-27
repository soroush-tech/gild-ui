import {
  at,
  state,
  transition,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '#src/engine/styleEngine'
import { focusRing, namesStates, onState } from '#src/style/states'

/** The heading the summary's button sits in: no margin of its own. */
export const accordionSummaryHeadingStyles: SharedStyleObject = { margin: 0 }

/** The button at rest: the whole width, its content and its icon apart, of no look of its own; off, half opaque. */
const buttonBase: SharedStyleObject = {
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  width: '100%',
  cursor: 'pointer',
  ...onState('disabled', { opacity: 0.5 }),
  ...namesStates('focused'),
  web: {
    boxSizing: 'border-box',
    margin: 0,
    borderWidth: 0,
    background: 'none',
    color: 'inherit',
    font: 'inherit',
    textAlign: 'start',
    ...at(state('disabled'), { cursor: 'not-allowed' }),
  },
}

/** What the styles of the button read. */
export interface AccordionSummaryButtonStyleProps {
  hasGutters: boolean
}

/** The button's room, its sides only with the gutters, and the keyboard's ring, inside its edge. */
const buttonLook: SharedStyleFunction<StyleTheme, AccordionSummaryButtonStyleProps> = ({
  theme,
  hasGutters,
}) => ({
  gap: theme.space[2],
  paddingTop: theme.space[2],
  paddingBottom: theme.space[2],
  paddingLeft: hasGutters ? theme.space[2] : 0,
  paddingRight: hasGutters ? theme.space[2] : 0,
  ...focusRing(theme.palette.primary.main, -2),
})

/** The styles of the button, in the order they are written. */
export const accordionSummaryButtonStyles = [buttonBase, buttonLook] as const

/** What the summary says: the room left. */
export const accordionSummaryContentStyles: SharedStyleObject = {
  flexGrow: 1,
  flexShrink: 1,
  flexBasis: 0,
  minWidth: 0,
}

/** What the styles of the icon read. */
export interface AccordionSummaryIconStyleProps {
  isExpanded: boolean
}

/**
 * The icon: turned over while open, in the theme's short time, as a transform: the web's CSS eases it, at
 * once for a user who asked for less motion; a phone's motion driver eases it, and its binding turns it at
 * once for such a user. Its motion is named in an object style first (`namesMotion`), so a phone draws it
 * as an animated view from its first render.
 */
export const accordionSummaryIconStyles: SharedStyleFunction<
  StyleTheme,
  AccordionSummaryIconStyleProps
> = ({ theme, isExpanded }) => ({
  flexShrink: 0,
  transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
  ...transition({ property: 'transform', duration: theme.transitions.duration.short }),
  web: {
    display: 'inline-flex',
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  },
})
