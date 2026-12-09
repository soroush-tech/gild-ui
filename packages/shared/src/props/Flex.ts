import type { FlexboxProps } from '@soroush.tech/styled-system'
import type { ComponentConfig, Theme } from '../theme/themes'
import type { ViewOwnProps } from './View'

/** Valid values for the gap prop - derived from theme.space keys. */
export type GapToken = keyof Theme['space']

// `gap` needs no declaration or wiring here since @soroush.tech/styled-system 5.8.0 -
// it arrives through View's `space` parser and `SpaceProps`.
/** Flex's own props: View's, and the flexbox props. */
export interface FlexOwnProps extends ViewOwnProps, FlexboxProps {}

/** The resolved props Flex's styled elements receive - what `ownerState` exposes. */
export type FlexOwnerState = Record<string, unknown>

/** The slots of Flex a theme can style with `styleOverrides`. */
export type FlexSlot = 'root'

/** What `theme.components.Flex` takes. */
export type FlexThemeConfig = ComponentConfig<FlexOwnerState, FlexSlot>
