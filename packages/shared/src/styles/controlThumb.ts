import { alpha } from '@umber-style/core'
/**
 * The shadow of a control's thumb on the web - a Switch's, a RangeInput's: three layers of
 * `theme.shadow.color`, which outline a light thumb on a light page. A phone draws the theme's first
 * elevation.
 */
export const controlThumbShadow = (theme: { shadow: { color: string } }) =>
  [
    `0px 2px 1px -1px ${alpha(theme.shadow.color, 0.2)}`,
    `0px 1px 1px 0px ${alpha(theme.shadow.color, 0.14)}`,
    `0px 1px 3px 0px ${alpha(theme.shadow.color, 0.12)}`,
  ].join(',')
