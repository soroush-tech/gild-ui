import type { SharedStyleFunction, StyleTheme } from '../engine/styleEngine'

/** On its own line above its control, a little room under it: a phone's text is a line of its own already. */
export const formLabelStyles: SharedStyleFunction<StyleTheme, object> = ({ theme }) => ({
  marginBottom: theme.space[0.5],
  web: { display: 'block' },
})
