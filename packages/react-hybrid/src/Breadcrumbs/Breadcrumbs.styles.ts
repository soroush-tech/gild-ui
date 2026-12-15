import { dir } from '@umber-style/rtl'
import { themeDefault } from '@gild-ui/core/theme'
import {
  alpha,
  type SharedStyleFunction,
  type SharedStyleObject,
  type StyleTheme,
} from '../engine/styleEngine'
import { focusRing, namesStates, onState } from '../style/states'

/** The list of crumbs: one row that wraps; on the web an `ol` with no marks and no room of its own. */
export const breadcrumbsListStyles: SharedStyleObject = {
  display: 'flex',
  flexDirection: 'row',
  flexWrap: 'wrap',
  alignItems: 'center',
  web: { padding: 0, margin: 0, listStyle: 'none' },
}

// A crumb is one line of the trail: a paragraph's spacing (a body1 Typography is a `p` on the web) would
// lift it off the others' line. A phone's text has none.
/** A crumb. */
export const breadcrumbsItemStyles: SharedStyleObject = {
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  web: { '& > *': { marginBlock: 0 } },
}

/**
 * Decoration between two crumbs, out of the pointer's selection. An icon separator points the way the
 * trail reads, so on the web it mirrors right to left; a phone draws the separator as it is given.
 */
export const breadcrumbsSeparatorStyles: SharedStyleFunction<StyleTheme, object> = ({ theme }) => ({
  display: 'flex',
  flexDirection: 'row',
  userSelect: 'none',
  marginInlineStart: theme.space[1],
  marginInlineEnd: theme.space[1],
  web: { '& svg': { transform: dir({ rtl: 'scaleX(-1)' }) as unknown as string } },
})

/** The button's look at rest: a small raised pill, apart from the links, of no look of a button's own. */
const collapsedBase: SharedStyleObject = {
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  cursor: 'pointer',
  ...namesStates('hovered', 'pressed', 'focused'),
  web: { appearance: 'none', borderWidth: 0, color: 'inherit' },
}

/** The button standing for the crumbs between: its room, its surface, its tint under a pointer or a finger, its ring. */
const collapsedLook: SharedStyleFunction<StyleTheme, object> = ({ theme }) => {
  const { main } = theme.palette[themeDefault(theme, 'color', 'primary')]
  const tint = { backgroundColor: alpha(main, 0.12) }
  return {
    marginInlineStart: theme.space[0.5],
    marginInlineEnd: theme.space[0.5],
    paddingTop: 0,
    paddingBottom: 0,
    paddingLeft: theme.space[0.5],
    paddingRight: theme.space[0.5],
    borderRadius: theme.radii.sm,
    backgroundColor: theme.background.paper,
    ...onState('hovered', tint),
    ...onState('pressed', tint),
    ...focusRing(main, theme.borderWidths.thin),
  }
}

/** The styles of the button, in the order they are written. */
export const breadcrumbsCollapsedStyles = [collapsedBase, collapsedLook] as const

/** The box of the button's icon. */
export const breadcrumbsCollapsedIconStyles: SharedStyleObject = {
  flexDirection: 'row',
  web: { display: 'inline-flex' },
}
