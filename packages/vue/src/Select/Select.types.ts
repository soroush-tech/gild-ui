import type { VNodeChild } from 'vue'
import type { SelectOwnProps, SelectSlot, SelectValue } from '@gild-ui/shared/props/Select'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'
import type { IconProps } from '../Icon/Icon.types'

export type {
  SelectBackgroundToken,
  SelectColor,
  SelectOwnerState,
  SelectSize,
  SelectSlot,
  SelectTextColor,
  SelectThemeConfig,
  SelectValue,
  SelectVariant,
} from '@gild-ui/shared/props/Select'

/**
 * The props of `Select`: its own props, the props of its icon, `modelValue` for `v-model` (`value`
 * still works), `style` and `slotProps`. Its options are the `MenuItem`s of the default slot, and the
 * web's `renderValue` is the scoped slot of that name. The web's `onChange`, `onOpen` and `onClose` are
 * the `change`, `open` and `close` emits.
 */
export type SelectProps = SelectOwnProps & {
  /** The chosen value - one option's, or a list with `multiple` - for `v-model`. It wins over `value`. */
  modelValue?: SelectValue
  iconProps?: Omit<IconProps, 'name'>
  /** Overrides the CSS of the root, the trigger: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<SelectSlot>
}

/**
 * The slots of the `Select` component: its options, `MenuItem`s, and what the trigger shows for the
 * current value in place of the chosen labels - the web's `renderValue`.
 */
export interface SelectSlots {
  default?: Slot
  renderValue?: (props: { value: SelectValue }) => VNodeChild
}

/**
 * What a `Select` emits: `change` with the next value as the choice changes, as the `onChange` of
 * React, and `update:modelValue` for `v-model`; `open` and `close` when the list asks to open or close,
 * as the web's `onOpen` and `onClose`, and `update:open` for `v-model:open`.
 */
export type SelectEmits = {
  change: (value: SelectValue) => true
  'update:modelValue': (value: SelectValue) => true
  open: () => true
  close: () => true
  'update:open': (open: boolean) => true
}
