import type { SharedStyleObject } from '../engine/styleEngine'

/**
 * The style of the root: on the web the shapes take the CSS `color` (`fill: currentColor`, which wins over
 * the fill an asset bakes in). A phone has no CSS: its drawing is given the colour (`BaseSvg`'s
 * `currentColor`).
 */
export const iconStyles: SharedStyleObject = { web: { fill: 'currentColor' } }
