import type { ToggleButtonValue } from '@gild-ui/shared/props/ToggleButton'
import type { ToggleButtonGroupOwnProps } from '@gild-ui/shared/props/ToggleButtonGroup'
import type { ButtonGroupProps } from '../ButtonGroup/ButtonGroup.types'
import type { StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  ToggleButtonGroupOwnerState,
  ToggleButtonGroupSlot,
  ToggleButtonGroupThemeConfig,
} from '@gild-ui/shared/props/ToggleButtonGroup'

/**
 * The props of `ToggleButtonGroup`: the props of `ButtonGroup` it keeps, its own, and `modelValue`
 * for `v-model` (`value` still works). `onChange` is the listener of the `change` event, below.
 */
export type ToggleButtonGroupProps = Omit<
  ButtonGroupProps,
  'variant' | 'onChange' | 'style' | keyof ToggleButtonGroupOwnProps
> &
  ToggleButtonGroupOwnProps & {
    modelValue?: ToggleButtonValue | ToggleButtonValue[] | null
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
  }

/**
 * What a `ToggleButtonGroup` emits on a press of one of its buttons: `change` with the next selection,
 * as the `onChange` of React fires, and `update:modelValue` for `v-model`. The selection is a single
 * value or `null` when `isExclusive`, a list (possibly empty) otherwise.
 */
export type ToggleButtonGroupEmits = {
  change: (value: ToggleButtonValue | ToggleButtonValue[] | null) => true
  'update:modelValue': (value: ToggleButtonValue | ToggleButtonValue[] | null) => true
}

/** The slots of the `ToggleButtonGroup` component: its toggle buttons. */
export interface ToggleButtonGroupSlots {
  default?: Slot
}
