import type { SlotProps, StyleOverride } from '#overrides'
import type {
  TransferListOwnProps,
  TransferListSlot,
  TransferListValue,
} from '@gild-ui/shared/props/TransferList'

export type {
  TransferListItem,
  TransferListOwnerState,
  TransferListSlot,
  TransferListThemeConfig,
  TransferListValue,
} from '@gild-ui/shared/props/TransferList'

export interface TransferListProps extends TransferListOwnProps {
  /** Fired as items move, with the values now on the right. */
  onChange?: (value: TransferListValue[]) => void
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<TransferListSlot>
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'data-testid'?: string
}
