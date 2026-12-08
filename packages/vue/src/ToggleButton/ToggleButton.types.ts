import type { ToggleButtonOwnProps, ToggleButtonValue } from '@gild-ui/shared/props/ToggleButton'
import type { ButtonProps, ButtonSlots } from '../Button/Button.types'
import type { StyleOverride } from '../overrides'

export type {
  ToggleButtonOwnerState,
  ToggleButtonSlot,
  ToggleButtonThemeConfig,
} from '@gild-ui/shared/props/ToggleButton'

/**
 * The props of `ToggleButton`: the props of `Button` it keeps, and its own. `onChange` is the
 * listener of the `change` event, below.
 */
export type ToggleButtonProps = Omit<
  ButtonProps,
  'variant' | 'href' | 'target' | 'rel' | 'value' | 'onChange' | 'style' | 'slotProps'
> &
  ToggleButtonOwnProps & {
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
  }

/** What a `ToggleButton` emits: `change` with its `value` when it is pressed, as the `onChange` of React fires. */
export type ToggleButtonEmits = {
  change: (value: ToggleButtonValue) => true
}

/** The slots of the `ToggleButton` component: the label, the icons and the loading indicator, as `Button`'s. */
export type ToggleButtonSlots = ButtonSlots
