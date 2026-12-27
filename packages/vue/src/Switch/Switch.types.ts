import type { SwitchOwnProps, SwitchSlot } from '@gild-ui/shared/props/Switch'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  SwitchColor,
  SwitchEdge,
  SwitchOwnerState,
  SwitchShape,
  SwitchSize,
  SwitchSlot,
  SwitchThemeConfig,
  SwitchVariant,
} from '@gild-ui/shared/props/Switch'

/**
 * The props of `Switch`: its own props, `v-model`, `style` and `slotProps`. The icons and the label
 * are slots; `class` and the space props go on the root, the `<label>`, and `data-*`, `aria-*` and
 * the listeners on the input, the element with the role.
 */
export type SwitchProps = SwitchOwnProps & {
  /** The checked state of `v-model`: wins over `checked`. */
  modelValue?: boolean
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<SwitchSlot>
  /** On the input, as every `aria-*` attribute: the element with the role. */
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  /** On the input, as every `data-*` attribute. */
  'data-testid'?: string
}

/**
 * What a `Switch` emits when the user toggles it: `change` with the input's event, as the `onChange`
 * of React fires, and `update:modelValue` with the new checked state, for `v-model`.
 */
export type SwitchEmits = {
  change: (event: Event) => true
  'update:modelValue': (checked: boolean) => true
}

/** The slots of the `Switch` component: the label, and the icons of the thumb off and on. */
export interface SwitchSlots {
  default?: Slot
  icon?: Slot
  checkedIcon?: Slot
}
