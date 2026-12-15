import type { NumberInputOwnProps, NumberInputSlot } from '@gild-ui/shared/props/NumberInput'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  NumberInputOwnerState,
  NumberInputSlot,
  NumberInputSpinButtons,
  NumberInputThemeConfig,
  NumberInputVariant,
} from '@gild-ui/shared/props/NumberInput'

/**
 * The props of `NumberInput`: its own props, and `modelValue` for `v-model` (`value` still works). The
 * web's `onChange` and `onChangeCommitted` are the `change` and `changeCommitted` emits, and its
 * `startContent` and `endContent` are slots.
 */
export type NumberInputProps = NumberInputOwnProps & {
  /** The number - `null` for none - for `v-model`. It wins over `value`. */
  modelValue?: number | null
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<NumberInputSlot>
}

/**
 * What a `NumberInput` emits: `change` as the number changes (typed, stepped or cleared), as the
 * `onChange` of React, `changeCommitted` when it is settled, and `update:modelValue` for `v-model`.
 */
export type NumberInputEmits = {
  change: (value: number | null) => true
  changeCommitted: (value: number | null) => true
  'update:modelValue': (value: number | null) => true
}

/** The slots of the `NumberInput` component: the content inside the frame before and after the number. */
export interface NumberInputSlots {
  startContent?: Slot
  endContent?: Slot
}
