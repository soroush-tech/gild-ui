import type { CheckboxOwnProps, CheckboxSlot } from '@gild-ui/shared/props/Checkbox'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  CheckboxColor,
  CheckboxOwnerState,
  CheckboxSize,
  CheckboxSlot,
  CheckboxThemeConfig,
} from '@gild-ui/shared/props/Checkbox'

/**
 * The props of `Checkbox`: its own props, `v-model`, `style` and `slotProps`. The icons and the label
 * are slots; `class` and the space props go on the root, the `<label>`, and `data-*`, `aria-*` and
 * the listeners on the input, the element with the role.
 */
export type CheckboxProps = CheckboxOwnProps & {
  /** The checked state of `v-model`: wins over `checked`. */
  modelValue?: boolean
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<CheckboxSlot>
  /** On the input, as every `aria-*` attribute: the element with the role. */
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  /** On the input, as every `data-*` attribute. */
  'data-testid'?: string
}

/**
 * What a `Checkbox` emits when the user toggles it: `change` with the input's event, as the
 * `onChange` of React fires, and `update:modelValue` with the new checked state, for `v-model`.
 */
export type CheckboxEmits = {
  change: (event: Event) => true
  'update:modelValue': (checked: boolean) => true
}

/** The slots of the `Checkbox` component: the label, and the icons of the unchecked and the checked state. */
export interface CheckboxSlots {
  default?: Slot
  icon?: Slot
  checkedIcon?: Slot
}
