import type { BorderProps, SpaceProps } from '@soroush.tech/styled-system'
import type { ComponentConfig, Theme } from '../theme/themes'

/** Valid values for the color prop - derived from theme.text keys. */
export type TableBodyColorToken = keyof Theme['text']

/** Valid values for the bg prop - derived from theme.background keys. */
export type TableBodyBackgroundToken = keyof Theme['background']

/** Valid values for the borderColor prop - derived from theme.border keys. */
export type TableBodyBorderColorToken = keyof Theme['border']

/**
 * TableBody's own props: the style props and the tokens it resolves. Each platform adds the attributes
 * of its element (the `tbody` of the web), `as`, `style` and the rows.
 */
export interface TableBodyOwnProps
  extends SpaceProps, Omit<BorderProps, 'borderColor' | 'borderRadius'> {
  /** Resolves against theme.text */
  color?: TableBodyColorToken
  /** Resolves against theme.background */
  bg?: TableBodyBackgroundToken
  /** Resolves against theme.border - light · primary · dark */
  borderColor?: TableBodyBorderColorToken
}

/** The resolved props TableBody's styled elements receive - what `ownerState` exposes. */
export type TableBodyOwnerState = Record<string, unknown>

/** The slots of TableBody a theme can style with `styleOverrides`. */
export type TableBodySlot = 'root'

/** What `theme.components.TableBody` takes. */
export type TableBodyThemeConfig = ComponentConfig<TableBodyOwnerState, TableBodySlot>
