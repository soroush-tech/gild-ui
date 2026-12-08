import type { SharedStyleFunction, StyleTheme } from '../engine/styleEngine'

/** Room above it, as a FormLabel has under it, so the text does not touch its control. */
export const formHelperTextStyles: SharedStyleFunction<StyleTheme, object> = ({ theme }) => ({
  marginTop: theme.space[0.5],
})
