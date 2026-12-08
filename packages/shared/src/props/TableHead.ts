import type { BorderProps, SpaceProps } from '@soroush.tech/styled-system'
import type { ComponentConfig, Theme } from '../theme/themes'

/** Valid values for the color prop - derived from theme.text keys. */
export type TableHeadColorToken = keyof Theme['text']

/** Valid values for the bg prop - derived from theme.background keys. */
export type TableHeadBackgroundToken = keyof Theme['background']

/** Valid values for the borderColor prop - derived from theme.border keys. */
export type TableHeadBorderColorToken = keyof Theme['border']

/**
 * TableHead's own props: the style props and the tokens it resolves. Each platform adds the attributes
 * of its element (the `thead` of the web), `as`, `style` and the rows.
 */
export interface TableHeadOwnProps
  extends SpaceProps, Omit<BorderProps, 'borderColor' | 'borderRadius'> {
  /** Resolves against theme.text */
  color?: TableHeadColorToken
  /** Resolves against theme.background */
  bg?: TableHeadBackgroundToken
  /** Resolves against theme.border - light · primary · dark */
  borderColor?: TableHeadBorderColorToken
}

/** The resolved props TableHead's styled elements receive - what `ownerState` exposes. */
export type TableHeadOwnerState = Record<string, unknown>

/** The slots of TableHead a theme can style with `styleOverrides`. */
export type TableHeadSlot = 'root'

/** What `theme.components.TableHead` takes. */
export type TableHeadThemeConfig = ComponentConfig<TableHeadOwnerState, TableHeadSlot>
