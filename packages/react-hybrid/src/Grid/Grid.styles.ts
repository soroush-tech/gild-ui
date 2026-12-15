import type { SharedStyleFunction, StyleTheme } from '../engine/styleEngine'

/** What the style of Grid reads: on a phone, the space between two rows, in points. */
export interface GridStyleProps {
  rowSpacing?: number
}

/**
 * A grid container: CSS grid on the web; on a phone, which has none, a column of rows a row gap apart,
 * each row a line of cells (`useGridTracks`).
 */
export const gridStyles: SharedStyleFunction<StyleTheme, GridStyleProps> = ({ rowSpacing }) => ({
  web: { display: 'grid' },
  native: { rowGap: rowSpacing },
})
