import type { BorderProps, SpaceProps } from '@soroush.tech/styled-system'
import type { ComponentConfig, Theme } from '../theme/themes'

/** Valid values for the color prop - derived from theme.text keys. */
export type TableFooterColorToken = keyof Theme['text']

/** Valid values for the bg prop - derived from theme.background keys. */
export type TableFooterBackgroundToken = keyof Theme['background']

/** Valid values for the borderColor prop - derived from theme.border keys. */
export type TableFooterBorderColorToken = keyof Theme['border']

/**
 * TableFooter's own props: the style props and the tokens it resolves. Each platform adds the attributes
 * of its element (the `tfoot` of the web), `as`, `style` and the rows.
 */
export interface TableFooterOwnProps
  extends SpaceProps, Omit<BorderProps, 'borderColor' | 'borderRadius'> {
  /** Resolves against theme.text */
  color?: TableFooterColorToken
  /** Resolves against theme.background */
  bg?: TableFooterBackgroundToken
  /** Resolves against theme.border - light · primary · dark */
  borderColor?: TableFooterBorderColorToken
}

/** The resolved props TableFooter's styled elements receive - what `ownerState` exposes. */
export type TableFooterOwnerState = Record<string, unknown>

/** The slots of TableFooter a theme can style with `styleOverrides`. */
export type TableFooterSlot = 'root'

/** What `theme.components.TableFooter` takes. */
export type TableFooterThemeConfig = ComponentConfig<TableFooterOwnerState, TableFooterSlot>
