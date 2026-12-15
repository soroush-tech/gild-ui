import type { NavTreeColor } from '@gild-ui/shared/props/NavTree'
import {
  alpha,
  at,
  state,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'
import { focusRing, namesStates, onState } from '../style/states'
import { keep } from '@umber-style/rtl'

type ThemeStyle = SharedStyleFunction<StyleTheme, object>

/** The tree: a column of groups and links, a `theme.space[1]` apart. */
export const navTreeStyles: ThemeStyle = ({ theme }) => ({
  flexDirection: 'column',
  gap: theme.space[1],
})

/** The padding of a row of the tree: `theme.space[1]` over and under, `theme.space[2]` at the sides. */
const rowPadding = (theme: StyleTheme): SharedStyleObject => ({
  paddingTop: theme.space[1],
  paddingBottom: theme.space[1],
  paddingLeft: theme.space[2],
  paddingRight: theme.space[2],
})

/** The name of a group that does not fold: a heading over its links. */
export const navGroupHeadingStyles: ThemeStyle = ({ theme }) => ({
  margin: 0,
  ...rowPadding(theme),
})

/**
 * The name of a group that folds: a row, its name at the start and its arrow at the end, washed while
 * the pointer is over it (and, on a phone, while a finger holds it). The browser's own marker is dropped.
 */
const navGroupSummaryLook: ThemeStyle = ({ theme }) => {
  const wash = alpha(theme.palette.primary.main, 0.1)
  return {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...rowPadding(theme),
    cursor: 'pointer',
    ...onState('hovered', { backgroundColor: wash }),
    web: {
      borderRadius: '1.5rem',
      listStyle: 'none',
      color: theme.text.initial,
      '&::-webkit-details-marker': { display: 'none' },
    },
    native: { borderRadius: 24, ...at(state('pressed'), { backgroundColor: wash }) },
  }
}

/** The keyboard's focus ring of a group's name, inside its edge. */
const navGroupSummaryFocus: ThemeStyle = ({ theme }) => focusRing(theme.palette.primary.main, -2)

/** The styles of the name of a group that folds, in the order they are written. */
export const navGroupSummaryStyles = [
  namesStates('hovered', 'pressed', 'focused'),
  navGroupSummaryLook,
  navGroupSummaryFocus,
] as const

/** The group's name in its row: it gives way to the arrow. */
export const navGroupNameStyles: SharedStyleObject = { flexShrink: 1 }

/** What the arrow of a group that folds reads: whether it is open, on a phone. */
export interface NavGroupArrowStyleProps {
  isOpen: boolean
}

/**
 * The arrow of a group that folds: the two sides of a square drawn with its borders, turned to point
 * down while it is closed and up while it is open. The web turns it as the `details` opens, with
 * scripts off; a phone as its group does. Its sides and its turn stay where they are in a mirrored app
 * (`keep()`, which a right-to-left plugin leaves as it is).
 */
export const navGroupArrowStyles: SharedStyleFunction<StyleTheme, NavGroupArrowStyleProps> = ({
  theme,
  isOpen,
}) => ({
  flexShrink: 0,
  marginRight: keep(theme.space[0.5]),
  borderStyle: 'solid',
  borderTopWidth: 0,
  borderLeftWidth: 0,
  borderRightWidth: keep(2),
  borderBottomWidth: 2,
  web: {
    width: '0.5rem',
    height: '0.5rem',
    borderColor: 'currentColor',
    transform: keep('rotate(45deg) translate(-2px, -2px)'),
    'details[open] > summary > &': { transform: keep('rotate(-135deg) translate(-2px, -2px)') },
  },
  native: {
    width: 8,
    height: 8,
    borderColor: theme.text.initial,
    transform: [{ rotate: isOpen ? '-135deg' : '45deg' }, { translateX: -2 }, { translateY: -2 }],
  },
})

/** The list of a group's links: a column, a `theme.space[0.25]` apart, with no marker. */
export const navGroupListStyles: ThemeStyle = ({ theme }) => ({
  margin: 0,
  padding: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: theme.space[0.25],
  web: { listStyle: 'none' },
})

/** What the styles of a link read. */
export interface NavLinkStyleProps {
  isCurrent: boolean
  /** The palette colour of the pill: the link's `color`, or its tree's. */
  accent: NavTreeColor
}

type LinkStyle = SharedStyleFunction<StyleTheme, NavLinkStyleProps>

/**
 * A link: a rounded row, the current page filled with the colour's tone, washed while the pointer is
 * over it (and, on a phone, while a finger holds it). On the web it is an anchor, in the text's colour
 * with no underline, and its type is bold for the current page.
 */
const navLinkLook: LinkStyle = ({ theme, isCurrent, accent }) => {
  const { main } = theme.palette[accent]
  const wash = alpha(main, isCurrent ? 0.28 : 0.1)
  return {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space[1],
    ...rowPadding(theme),
    backgroundColor: isCurrent ? alpha(main, 0.28) : 'transparent',
    ...onState('hovered', { backgroundColor: wash }),
    web: {
      borderRadius: '1.5rem',
      color: theme.text.initial,
      textDecorationLine: 'none',
      fontWeight: isCurrent ? 600 : 400,
    },
    native: { borderRadius: 24, ...at(state('pressed'), { backgroundColor: wash }) },
  }
}

/** The keyboard's focus ring of a link, inside its edge, in its colour. */
const navLinkFocus: LinkStyle = ({ theme, accent }) => focusRing(theme.palette[accent].main, -2)

/** The styles of a link, in the order they are written. */
export const navLinkStyles = [
  namesStates('hovered', 'pressed', 'focused'),
  navLinkLook,
  navLinkFocus,
] as const

/** The name of a link: it takes the room of the row; bold for the current page (a phone's text inherits no weight). */
export const navLinkLabelStyles: SharedStyleFunction<
  StyleTheme,
  Pick<NavLinkStyleProps, 'isCurrent'>
> = ({ isCurrent }) => ({
  flexGrow: 1,
  flexShrink: 1,
  flexBasis: 'auto',
  minWidth: 0,
  native: { fontWeight: isCurrent ? '600' : '400' },
})

/** The note beside the name: small, in the secondary text colour. */
export const navLinkNoteStyles: ThemeStyle = ({ theme }) => ({
  flexShrink: 0,
  fontSize: theme.fontSizes[0],
  color: theme.text.secondary,
})
