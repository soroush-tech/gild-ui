import type {
  TransferListOwnProps,
  TransferListSlot,
  TransferListValue,
} from '@gild-ui/shared/props/TransferList'
import type { SlotProps, StyleOverride } from '../overrides'

export type {
  TransferListItem,
  TransferListOwnerState,
  TransferListSlot,
  TransferListThemeConfig,
  TransferListValue,
} from '@gild-ui/shared/props/TransferList'

/**
 * The props of `TransferList`: its own props, `v-model` on the values on the right, `style` and
 * `slotProps`. `class`, the space props, `data-*` and `aria-*` go on the root, the `role="group"`.
 */
export type TransferListProps = TransferListOwnProps & {
  /** The values on the right, of `v-model`: wins over `value`. */
  modelValue?: readonly TransferListValue[]
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<TransferListSlot>
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'data-testid'?: string
}

/**
 * What a `TransferList` emits as items move: `change` with the values now on the right, as the web's
 * `onChange` fires, and `update:modelValue` with them, for `v-model`.
 */
export type TransferListEmits = {
  change: (value: TransferListValue[]) => true
  'update:modelValue': (value: TransferListValue[]) => true
}

/** The slots of the `TransferList` component: none, its words are props. */
export type TransferListSlots = Record<never, never>
