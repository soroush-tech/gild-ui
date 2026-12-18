import type { SharedStyleFunction, StyleTheme } from '../../engine/styleEngine'

/**
 * The title of an Alert: the first line of its message, on a line of its own, in a heavier weight; the
 * rest of its type is the alert's, which a phone's text takes from the alert's scope.
 */
export const alertTitleStyles: SharedStyleFunction<StyleTheme, object> = ({ theme }) => ({
  marginBottom: theme.space[0.25],
  fontWeight: theme.fontWeights.semiBold,
  web: { display: 'block' },
})
