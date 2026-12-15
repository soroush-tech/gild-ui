import type { SpaceProps } from '@soroush.tech/styled-system'
import type { ComponentConfig } from '../theme/themes'
import type { IconName } from './Icon'

export type TableSortLabelDirection = 'asc' | 'desc'

/**
 * TableSortLabel's own props: the state of its column and its arrow. Each platform adds the attributes
 * of its element (the `button` of the web), `style`, `slotProps`, the props of its icon and the label.
 */
export interface TableSortLabelOwnProps extends SpaceProps {
  /** Marks the currently-sorted column - shows the icon fully opaque. Default: `false`. */
  isActive?: boolean
  /** Current sort direction - rotates the arrow. Default: `'asc'`. */
  direction?: TableSortLabelDirection
  /**
   * Hides the inactive sort icon, revealing it on hover/focus. Set `false` to
   * keep it always visible (dimmed while inactive). Inherited from the
   * enclosing `Table`'s `shouldHideSortIcon` via `TableContext`. Default: `true`.
   */
  shouldHideSortIcon?: boolean
  /** Sort arrow icon. Default: `'arrow_upward'`. */
  iconName?: IconName
}

/** The resolved props TableSortLabel's styled elements receive - what `ownerState` exposes. */
export type TableSortLabelOwnerState = Record<string, unknown>

/** The slots of TableSortLabel a theme can style with `styleOverrides`. */
export type TableSortLabelSlot = 'root' | 'icon'

/** What `theme.components.TableSortLabel` takes. */
export type TableSortLabelThemeConfig = ComponentConfig<
  TableSortLabelOwnerState,
  TableSortLabelSlot
>
