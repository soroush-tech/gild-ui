import type { ComponentConfig, Theme } from '../theme/themes'
import type { FlexOwnProps } from './Flex'

export type PaperElevation =
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20
  | 21
  | 22
  | 23
  | 24

/**
 * Paper's own props: Flex's, and its surface. Each platform adds its element's attributes, `style`,
 * `as`, `transition` and `borderStyle`, typed by its own CSS properties.
 */
export interface PaperOwnProps extends FlexOwnProps {
  /** Shadow depth - 0 (flat) to 24 (highest). Resolves to theme.shadows[n]. Default: 1. */
  elevation?: PaperElevation
  /** Resolves against theme.border - light · primary · dark */
  borderColor?: keyof Theme['border']
  /** Resolves against theme.borderWidths - none · thin · base · thick */
  borderWidth?: keyof Theme['borderWidths']
}

/** The resolved props Paper's styled elements receive - what `ownerState` exposes. */
export type PaperOwnerState = Record<string, unknown>

/** The slots of Paper a theme can style with `styleOverrides`. */
export type PaperSlot = 'root'

/** What `theme.components.Paper` takes. */
export type PaperThemeConfig = ComponentConfig<PaperOwnerState, PaperSlot>
