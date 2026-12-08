import { themeDefault } from '@gild-ui/core/theme'
import type { SharedStyleFunction, StyleTheme } from '../../engine/styleEngine'
import { focusRing, namesStates } from '../../style/states'

type ListStyle = SharedStyleFunction<StyleTheme, object>

/** The list: a column, a little room above and below its rows, no bullets on the web. */
const menuListLook: ListStyle = ({ theme }) => ({
  flexDirection: 'column',
  marginTop: 0,
  marginRight: 0,
  marginBottom: 0,
  marginLeft: 0,
  paddingLeft: 0,
  paddingRight: 0,
  paddingTop: theme.space[0.5],
  paddingBottom: theme.space[0.5],
  web: { display: 'flex', listStyle: 'none' },
})

/** A list with no row to focus takes the focus itself: outlined for the keys, inside its edge, as a row is. */
const menuListFocus: ListStyle = ({ theme }) =>
  focusRing(theme.palette[themeDefault(theme, 'color', 'primary')].main, -2)

/** The styles of the list, in the order they are written. */
export const menuListStyles = [namesStates('focused'), menuListLook, menuListFocus] as const
