import type { SharedStyleFunction, StyleTheme } from '../../engine/styleEngine'

/** A `role="separator"` line between groups of rows: a hairline of the theme's light border. */
export const menuDividerStyles: SharedStyleFunction<StyleTheme, object> = ({ theme }) => ({
  height: 0,
  marginTop: theme.space[0.5],
  marginBottom: theme.space[0.5],
  borderTopWidth: theme.borderWidths.thin,
  borderTopColor: theme.border.light,
  web: { listStyle: 'none', borderTopStyle: 'solid' },
})
