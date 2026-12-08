import type { PaletteColor } from '@gild-ui/core/theme'
import type { BorderProps, SpaceProps } from '@soroush.tech/styled-system'
import type { ComponentConfig, Theme } from '../theme/themes'

/** Palette color driving the hover/selected shading - a `theme.palette` key. */
export type TableRowColor = PaletteColor

/** Valid values for the bg prop - derived from theme.background keys. */
export type TableRowBackgroundToken = keyof Theme['background']

/** Valid values for the borderColor prop - derived from theme.border keys. */
export type TableRowBorderColorToken = keyof Theme['border']

/**
 * TableRow's own props: the style props, the tokens it resolves and its states. Each platform adds the
 * attributes of its element (the `tr` of the web), `as`, `style` and the cells.
 */
export interface TableRowOwnProps
  extends SpaceProps, Omit<BorderProps, 'borderColor' | 'borderRadius'> {
  /**
   * Palette color for the hover/selected shading - maps to `theme.palette[color]`
   * (hover → `.light`, selected → `.dark`, both with `contrastText`). Falls back
   * to the enclosing `Table`'s `color`. Default: 'primary', overridable via `theme.defaults.color`.
   */
  color?: TableRowColor
  /** Resolves against theme.background */
  bg?: TableRowBackgroundToken
  /** Resolves against theme.border - light · primary · dark */
  borderColor?: TableRowBorderColorToken
  /** Shades the row on hover with `theme.palette[color].light`. Default: `false`. */
  isHoverable?: boolean
  /** Fills the row with `theme.palette[color].dark` + contrast text. Default: `false`. */
  isSelected?: boolean
}

/** The resolved props TableRow's styled elements receive - what `ownerState` exposes. */
export type TableRowOwnerState = Record<string, unknown>

/** The slots of TableRow a theme can style with `styleOverrides`. */
export type TableRowSlot = 'root'

/** What `theme.components.TableRow` takes. */
export type TableRowThemeConfig = ComponentConfig<TableRowOwnerState, TableRowSlot>
