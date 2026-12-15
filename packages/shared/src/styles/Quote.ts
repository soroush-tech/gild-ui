import type { StyleTheme } from '../theme/themes'

/**
 * A 2px primary border on the side its text starts - the left, the right in a right-to-left page,
 * with or without the plugin.
 */
export const quoteStyles = ({ theme }: { theme: StyleTheme }) => ({
  borderInlineStart: `2px solid ${theme.border.primary}`,
})
