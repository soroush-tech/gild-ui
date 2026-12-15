import type { StyleOverride } from '#overrides'
import type { ToggleButtonOwnProps, ToggleButtonValue } from '@gild-ui/shared/props/ToggleButton'
import type { ButtonProps } from '../../Button/Button.types'

export type {
  ToggleButtonOwnerState,
  ToggleButtonSlot,
  ToggleButtonThemeConfig,
} from '@gild-ui/shared/props/ToggleButton'

export interface ToggleButtonProps
  extends
    Omit<
      ButtonProps,
      'variant' | 'href' | 'target' | 'rel' | 'value' | 'onChange' | 'style' | 'slotProps'
    >,
    ToggleButtonOwnProps {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  /** Fired with the button's `value` when toggled. */
  onChange?: (value: ToggleButtonValue) => void
}
