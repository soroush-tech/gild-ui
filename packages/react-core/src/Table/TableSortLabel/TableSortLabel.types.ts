import type { ButtonHTMLAttributes } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { IconProps } from '#src/Icon/Icon.types'
import type {
  TableSortLabelOwnProps,
  TableSortLabelSlot,
} from '@gild-ui/shared/props/TableSortLabel'

export type {
  TableSortLabelDirection,
  TableSortLabelOwnerState,
  TableSortLabelSlot,
  TableSortLabelThemeConfig,
} from '@gild-ui/shared/props/TableSortLabel'

export interface TableSortLabelProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color' | 'style'>, TableSortLabelOwnProps {
  /** Extra props for the sort arrow icon. */
  iconProps?: Omit<IconProps, 'name'>
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<TableSortLabelSlot>
}
