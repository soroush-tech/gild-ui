import type { PaletteColor } from '@gild-ui/core/theme'
import type { BorderProps, LayoutProps, SpaceProps } from '@soroush.tech/styled-system'
import type { ComponentConfig, Theme } from '../theme/themes'

/** Valid values for the bg prop - derived from theme.background keys. */
export type TableBackgroundToken = keyof Theme['background']

/** Valid values for the size prop - derived from theme.sizes keys. */
export type TableSize = keyof Theme['sizes']

/** Valid values for the borderColor prop - derived from theme.border keys. */
export type TableBorderColorToken = keyof Theme['border']

/** Table-wide text alignment - inherited by head, body, and footer cells alike. */
export type TableAlign = 'left' | 'right' | 'center' | 'justify'

/** Cell padding modes broadcast from `Table` to descendant cells. */
export type TableCellPadding = 'normal' | 'none'

/** The table section a cell lives in - drives `TableCell`'s th/td element resolution. */
export type TableSection = 'head' | 'body' | 'footer'

/** Table-wide cell config, provided by `Table` and consumed by `TableCell` / `TableSortLabel`. */
export interface TableContextValue {
  size?: keyof Theme['sizes']
  cellPadding?: TableCellPadding
  hasStickyHeader?: boolean
  /** Palette color for descendant rows' hover/selected shading - a row's own `color` wins. */
  color?: keyof Theme['palette']
  /** Hides inactive sort icons (revealed on hover/focus). */
  shouldHideSortIcon?: boolean
  /** Truncates overflowing cell text with an ellipsis. */
  hasEllipsis?: boolean
}

/**
 * Table's own props: the style props, the tokens it resolves and the cell config it gives its cells.
 * Each platform adds the attributes of its element, `as`, `style` and the content.
 */
export interface TableOwnProps extends SpaceProps, LayoutProps, Omit<BorderProps, 'borderColor'> {
  /**
   * Palette color for descendant rows' hover/selected shading - broadcast to
   * `TableRow`s via `TableContext`; a row's own `color` wins.
   */
  color?: PaletteColor
  /** Resolves against theme.background */
  bg?: TableBackgroundToken
  /** Resolves against theme.border - light · primary · dark */
  borderColor?: TableBorderColorToken
  /** Cell density - broadcast to descendant `TableCell`s via `TableContext`. Default: 'md', overridable via `theme.defaults.size`. */
  size?: TableSize
  /** Cell padding mode - broadcast to descendant `TableCell`s. `'none'` zeroes cell padding. Default: `'normal'`. */
  cellPadding?: TableCellPadding
  /** Makes header cells stick to the top of a scrolling `TableContainer`. Default: `false`. */
  hasStickyHeader?: boolean
  /**
   * Hides inactive sort icons (revealed on hover/focus) - broadcast to
   * descendant `TableSortLabel`s via `TableContext`. Set `false` to keep them
   * always visible (dimmed). Default: `true`.
   */
  shouldHideSortIcon?: boolean
  /**
   * Truncates overflowing cell text with an ellipsis - broadcast to descendant
   * `TableCell`s via `TableContext`. Cells need a constrained width (e.g.
   * `maxWidth`) for the truncation to kick in. Default: `false`.
   */
  hasEllipsis?: boolean
  /** Default text alignment for every cell - cells with `align="inherit"` (the default) follow it. */
  align?: TableAlign
}

/** The resolved props Table's styled elements receive - what `ownerState` exposes. */
export type TableOwnerState = Record<string, unknown>

/** The slots of Table a theme can style with `styleOverrides`. */
export type TableSlot = 'root'

/** What `theme.components.Table` takes. */
export type TableThemeConfig = ComponentConfig<TableOwnerState, TableSlot>
