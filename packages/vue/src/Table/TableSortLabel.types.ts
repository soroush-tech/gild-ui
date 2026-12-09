import type { ButtonHTMLAttributes } from 'vue'
import type {
  TableSortLabelOwnProps,
  TableSortLabelSlot,
} from '@gild-ui/shared/props/TableSortLabel'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'
import type { IconProps } from '../Icon/Icon.types'

export type {
  TableSortLabelDirection,
  TableSortLabelOwnerState,
  TableSortLabelSlot,
  TableSortLabelThemeConfig,
} from '@gild-ui/shared/props/TableSortLabel'

/**
 * The props of `TableSortLabel`: its own props, the props of its icon, and the attributes and
 * listeners of the `button` in Vue's form.
 */
export type TableSortLabelProps = TableSortLabelOwnProps &
  Omit<ButtonHTMLAttributes, keyof TableSortLabelOwnProps | 'style'> & {
    /** Extra props for the sort arrow icon. */
    iconProps?: Omit<IconProps, 'name'>
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
    style?: StyleOverride
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
    slotProps?: SlotProps<TableSortLabelSlot>
  }

/** The slots of the `TableSortLabel` component: the label. */
export interface TableSortLabelSlots {
  default?: Slot
}
