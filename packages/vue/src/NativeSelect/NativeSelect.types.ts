import type { SelectHTMLAttributes } from 'vue'
import type { NativeSelectOwnProps, NativeSelectSlot } from '@gild-ui/shared/props/NativeSelect'
import type { SlotProps, StyleOverride } from '../overrides'
import type { IconProps } from '../Icon/Icon.types'

export type {
  NativeSelectBackgroundToken,
  NativeSelectColor,
  NativeSelectOption,
  NativeSelectOwnerState,
  NativeSelectSize,
  NativeSelectSlot,
  NativeSelectTextColor,
  NativeSelectThemeConfig,
  NativeSelectVariant,
} from '@gild-ui/shared/props/NativeSelect'

/**
 * The props of `NativeSelect`: its own props, the props of its icon and the attributes of the native
 * `<select>` in Vue's form, and `modelValue` for `v-model` (`value` still works). The web's `onChange`
 * is the `change` emit.
 */
export type NativeSelectProps = NativeSelectOwnProps & {
  /** The chosen option's value, for `v-model`. It wins over `value`. */
  modelValue?: string | number
  /** Extra props for the dropdown icon. */
  iconProps?: Omit<IconProps, 'name'>
  /** Extra attributes spread onto the native `<select>`. Explicit top-level props, `data-*` and `aria-*` too, take priority. */
  selectProps?: Omit<SelectHTMLAttributes, 'style'>
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<NativeSelectSlot>
}

/**
 * What a `NativeSelect` emits: `change` with the chosen option's original value (a number stays a
 * number), as the `onChange` of React, and `update:modelValue` for `v-model`.
 */
export type NativeSelectEmits = {
  change: (value: string | number) => true
  'update:modelValue': (value: string | number) => true
}

/** The slots of the `NativeSelect` component: none, its options are data. */
export type NativeSelectSlots = Record<never, never>
