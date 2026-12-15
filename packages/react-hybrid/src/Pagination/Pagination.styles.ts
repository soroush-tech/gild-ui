import type { SharedStyleFunction, StyleTheme } from '../engine/styleEngine'

/**
 * The list: the items in a row that wraps, a quarter of a `rem` between them, with no marks or room of
 * its own.
 */
export const paginationListStyles: SharedStyleFunction<StyleTheme, object> = ({ theme }) => ({
  flexDirection: 'row',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: theme.space[0.5],
  margin: 0,
  padding: 0,
  web: { display: 'flex', listStyle: 'none' },
})
