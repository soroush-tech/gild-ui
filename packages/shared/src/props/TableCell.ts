import type {
  BorderProps,
  SpaceProps,
  TypographyProps as SystemTypographyProps,
} from '@soroush.tech/styled-system'
import type { ComponentConfig, Theme } from '../theme/themes'
import type { TableCellPadding, TableSection } from './Table'

export type { TableCellPadding, TableSection } from './Table'

/** Cell type - inherited from the enclosing section, overridable per cell. */
export type TableCellVariant = TableSection

export type TableCellAlign = 'left' | 'right' | 'center' | 'justify' | 'inherit'

export type TableCellSortDirection = 'asc' | 'desc'

/** Valid values for the color prop - derived from theme.text keys. */
export type TableCellColorToken = keyof Theme['text']

/** Valid values for the bg prop - derived from theme.background keys. */
export type TableCellBackgroundToken = keyof Theme['background']

/** Valid values for the borderColor prop - derived from theme.border keys. */
export type TableCellBorderColorToken = keyof Theme['border']

/**
 * TableCell's own props: the style props, the tokens it resolves and what it takes over from its
 * `Table`. Each platform adds the attributes of its element (`td` or `th` on the web), `as`, `style`
 * and the content.
 */
export interface TableCellOwnProps
  extends SpaceProps, SystemTypographyProps, Omit<BorderProps, 'borderColor' | 'borderRadius'> {
  /** Resolves against theme.text */
  color?: TableCellColorToken
  /** Resolves against theme.background */
  bg?: TableCellBackgroundToken
  /** Resolves against theme.border - light · primary · dark */
  borderColor?: TableCellBorderColorToken
  /** Cell type - overrides the enclosing `TableHead`/`TableBody`/`TableFooter` section. */
  variant?: TableCellVariant
  /** Text alignment of the cell content. Numbers should be right-aligned. Default: `'inherit'`. */
  align?: TableCellAlign
  /** Cell density - overrides the `Table`'s `size`. Resolves against `theme.sizes`. */
  size?: keyof Theme['sizes']
  /** Cell padding mode - overrides the `Table`'s `cellPadding`. `'none'` zeroes padding. */
  cellPadding?: TableCellPadding
  /** Sets `aria-sort` on the cell - a11y only, pair with `TableSortLabel` for the control. */
  sortDirection?: TableCellSortDirection
  /**
   * Truncates overflowing text with an ellipsis - inherits the `Table`'s
   * `hasEllipsis`. Needs a constrained width (e.g. `maxWidth`) to kick in.
   */
  hasEllipsis?: boolean
}

/** The resolved props TableCell's styled elements receive - what `ownerState` exposes. */
export type TableCellOwnerState = Record<string, unknown>

/** The slots of TableCell a theme can style with `styleOverrides`. */
export type TableCellSlot = 'root'

/** What `theme.components.TableCell` takes. */
export type TableCellThemeConfig = ComponentConfig<TableCellOwnerState, TableCellSlot>
