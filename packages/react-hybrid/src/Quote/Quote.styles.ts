import type { SharedStyleFunction, StyleTheme } from '../engine/styleEngine'

/**
 * A 2px primary border on the side its text starts: the left, the right right to left. The web's is
 * the logical `border-inline-start`; a phone's is `borderStart*`, which the platform mirrors right to
 * left as the web does, with or without the `rtl()` plugin.
 */
export const quoteStyles: SharedStyleFunction<StyleTheme, object> = ({ theme }) => ({
  web: {
    borderInlineStartWidth: 2,
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: theme.border.primary,
  },
  native: {
    borderStartWidth: 2,
    borderStartColor: theme.border.primary,
    borderStyle: 'solid',
  },
})
