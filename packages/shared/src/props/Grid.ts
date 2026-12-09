import type {
  GridProps as SystemGridProps,
  FlexboxProps,
  LayoutGridProps,
} from '@soroush.tech/styled-system'
import type { ComponentConfig, Theme } from '../theme/themes'
import type { ViewOwnProps } from './View'

/** Valid values for the gap / columnGap / rowGap props - derived from theme.space keys. */
export type GapToken = keyof Theme['space']

// gap / columnGap / rowGap need no declaration or wiring here since
// @soroush.tech/styled-system 5.8.0 - they arrive through View's `space` parser
// and `SpaceProps`.
/**
 * Grid's own props: View's, the grid and flexbox props, and `layout`, which lays the grid out from
 * `theme.layout` - the theme's columns, gutter and margin per breakpoint, its own at every
 * breakpoint (`layout={{ maxWidth: '1280px' }}`), or its own from a named breakpoint up:
 * `layout={{ lg: { columns: 16 } }}`. View draws the frame (margin, max width); Grid adds the
 * columns. The gutter is the grid's own `gap` / `columnGap` where it sets one - single or
 * responsive - and the theme's elsewhere; rows take `gap` or `rowGap`.
 */
export interface GridOwnProps
  extends Omit<ViewOwnProps, 'layout'>, SystemGridProps, FlexboxProps, LayoutGridProps {}

/** The resolved props Grid's styled elements receive - what `ownerState` exposes. */
export type GridOwnerState = Record<string, unknown>

/** The slots of Grid a theme can style with `styleOverrides`. */
export type GridSlot = 'root'

/** What `theme.components.Grid` takes. */
export type GridThemeConfig = ComponentConfig<GridOwnerState, GridSlot>
