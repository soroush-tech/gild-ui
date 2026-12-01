import type { FlexboxProps } from '@soroush.tech/styled-system'
import type { ViewProps } from '../View/View.types'
import type { ComponentConfig, Theme } from '../theme/themes'

/** Valid values for the gap prop - derived from theme.space keys. */
export type GapToken = keyof Theme['space']

// `gap` needs no declaration or wiring here since @soroush.tech/styled-system 5.8.0 -
// it arrives through View's `space` parser and `SpaceProps`.
/**
 * `layout` puts the flex container on the page frame, as on any View: the theme's margin and
 * max width per breakpoint. The flexbox stays as set - a column by default, a row with
 * `flexDirection="row"`. Columns are Grid's: content on the page columns uses `<Grid layout>`.
 */
export interface FlexProps extends ViewProps, FlexboxProps {}

/** The resolved props Flex's styled elements receive - what `ownerState` exposes. */
export type FlexOwnerState = Record<string, unknown>

/** The slots of Flex a theme can style with `styleOverrides`. */
export type FlexSlot = 'root'

/** What `theme.components.Flex` takes. */
export type FlexThemeConfig = ComponentConfig<FlexOwnerState, FlexSlot>
