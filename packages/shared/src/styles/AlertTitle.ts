import { get } from '@soroush.tech/styled-system'
import type { StyleTheme } from '../theme/themes'

/** The title of an Alert: the first line of its message, in a heavier weight. */
export const alertTitleStyles = ({ theme }: { theme: StyleTheme }) => ({
  marginBottom: theme.space[0.25],
  fontWeight: get(theme, 'fontWeights.semiBold'),
})
