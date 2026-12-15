import { get } from '@soroush.tech/styled-system'
import type { StyleTheme } from '../theme/themes'

/** A `role="separator"` line between groups of rows in a menu's list. */
export const menuDividerStyles = ({ theme }: { theme: StyleTheme }) => ({
  listStyle: 'none',
  height: 0,
  marginTop: theme.space[0.5],
  marginBottom: theme.space[0.5],
  borderTopWidth: theme.borderWidths.thin,
  borderTopStyle: 'solid' as const,
  borderTopColor: get(theme, 'border.light'),
})
