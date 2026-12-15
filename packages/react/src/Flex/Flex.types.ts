import type { FlexOwnProps } from '@gild-ui/shared/props/Flex'
import type { ViewProps } from '../View/View.types'

export type {
  GapToken,
  FlexOwnerState,
  FlexSlot,
  FlexThemeConfig,
} from '@gild-ui/shared/props/Flex'

/**
 * `layout` puts the flex container on the page frame, as on any View: the theme's margin and
 * max width per breakpoint. The flexbox stays as set - a column by default, a row with
 * `flexDirection="row"`. Columns are Grid's: content on the page columns uses `<Grid layout>`.
 */
export interface FlexProps extends ViewProps, FlexOwnProps {}
