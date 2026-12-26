import type { GridOwnProps } from '@gild-ui/shared/props/Grid'
import type { ViewProps } from '../View/View.types'

export type {
  GapToken,
  GridOwnerState,
  GridSlot,
  GridThemeConfig,
} from '@gild-ui/shared/props/Grid'

/**
 * `layout` lays the grid out from `theme.layout` - the theme's columns, gutter and margin per
 * breakpoint, its own at every breakpoint (`layout={{ maxWidth: '1280px' }}`), or its own from
 * a named breakpoint up: `layout={{ lg: { columns: 16 } }}`. View draws the frame (margin, max
 * width); Grid adds the columns. The gutter is the grid's own `gap` / `columnGap` where it sets
 * one - single or responsive - and the theme's elsewhere; rows take `gap` or `rowGap`.
 */
export interface GridProps extends Omit<ViewProps, 'layout'>, GridOwnProps {}
