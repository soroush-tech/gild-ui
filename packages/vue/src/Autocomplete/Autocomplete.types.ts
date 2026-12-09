import type { VNodeChild } from 'vue'
import type {
  AutocompleteChangeReason,
  AutocompleteInputReason,
  AutocompleteOwnProps,
  AutocompleteSlot,
  AutocompleteValue,
} from '@gild-ui/shared/props/Autocomplete'
import type { SlotProps, StyleOverride } from '../overrides'

export type {
  AutocompleteChangeReason,
  AutocompleteInputReason,
  AutocompleteOwnerState,
  AutocompleteSlot,
  AutocompleteThemeConfig,
  AutocompleteValue,
  AutocompleteVariant,
} from '@gild-ui/shared/props/Autocomplete'

/**
 * The props of `Autocomplete`: its own props, `v-model` on the value and `v-model:inputValue` on the
 * text, `style` and `slotProps`. The row an option draws is the `option` slot; `class` and the space
 * props go on the frame, `data-*`, `aria-*` and the other listeners on the `role="combobox"` input.
 */
export type AutocompleteProps<
  T = string,
  Multiple extends boolean | undefined = false,
> = AutocompleteOwnProps<T, Multiple> & {
  /** The value of `v-model`: wins over `value`. */
  modelValue?: AutocompleteValue<T, Multiple>
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<AutocompleteSlot>
  /** On the field, as every `aria-*` attribute: the `role="combobox"` input. It names the list too. */
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  /** On the field, as every `data-*` attribute. `slotProps.root` puts one on the frame. */
  'data-testid'?: string
}

/**
 * What an `Autocomplete` emits: `change` as the choice changes and `inputChange` as the text changes,
 * each with the event and why, as the web's `onChange` and `onInputChange` fire; `update:modelValue`
 * and `update:inputValue` with the new value and text, for `v-model` and `v-model:inputValue`.
 */
export type AutocompleteEmits<T = string, Multiple extends boolean | undefined = false> = {
  change: (
    event: Event,
    value: AutocompleteValue<T, Multiple>,
    reason: AutocompleteChangeReason
  ) => true
  inputChange: (event: Event, value: string, reason: AutocompleteInputReason) => true
  'update:modelValue': (value: AutocompleteValue<T, Multiple>) => true
  'update:inputValue': (value: string) => true
}

/** What the `option` slot is given: the option, and whether it is chosen and highlighted. */
export interface AutocompleteOptionSlotProps<T = string> {
  option: T
  isSelected: boolean
  isHighlighted: boolean
}

/** The slots of the `Autocomplete` component: `option`, the row an option draws - the web's `renderOption`. */
export interface AutocompleteSlots<T = string> {
  option?: (props: AutocompleteOptionSlotProps<T>) => VNodeChild
}
