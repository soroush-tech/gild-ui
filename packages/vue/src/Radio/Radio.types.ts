import type { InputHTMLAttributes } from 'vue'
import type { RadioOwnProps, RadioSlot } from '@gild-ui/shared/props/Radio'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  RadioColor,
  RadioOwnerState,
  RadioSize,
  RadioSlot,
  RadioThemeConfig,
} from '@gild-ui/shared/props/Radio'

/** The value a radio stands for in its group, which `v-model` holds. */
type RadioValue = NonNullable<RadioOwnProps['value']>

/**
 * The props of `Radio`: its own props, `v-model`, `inputProps`, `style` and `slotProps`. The icons and
 * the label are slots; `class` and the space props go on the root, the `<label>`, and `data-*`,
 * `aria-*` and the listeners on the input, the element with the role.
 */
export type RadioProps = RadioOwnProps & {
  /** The value of the group, for `v-model`: the radio is checked when it is its `value`. `checked` wins. */
  modelValue?: RadioValue
  /** Extra attributes of the underlying `<input>` (e.g. `tabindex`). Explicit top-level props, `data-*` and `aria-*` too, take priority. */
  inputProps?: Omit<InputHTMLAttributes, 'style'>
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<RadioSlot>
  /** On the input, as every `aria-*` attribute: the element with the role. */
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  /** On the input, as every `data-*` attribute. */
  'data-testid'?: string
}

/**
 * What a `Radio` emits when the user selects it: `change` with the input's event, as the `onChange`
 * of React fires, and `update:modelValue` with its `value`, for the `v-model` of its group.
 */
export type RadioEmits = {
  change: (event: Event) => true
  'update:modelValue': (value: RadioValue | undefined) => true
}

/** The slots of the `Radio` component: the label, and the icons of the unchecked and the checked state. */
export interface RadioSlots {
  default?: Slot
  icon?: Slot
  checkedIcon?: Slot
}
