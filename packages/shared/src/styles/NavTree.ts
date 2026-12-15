import type { StyleTheme } from '../theme/themes'

/** The root: a column of groups and links, a `theme.space[1]` apart. */
export const navTreeStyles = ({ theme }: { theme: StyleTheme }) => ({
  flexDirection: 'column' as const,
  gap: theme.space[1],
})
