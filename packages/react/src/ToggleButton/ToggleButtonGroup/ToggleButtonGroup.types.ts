import type { StyleOverride } from '#overrides'
import type { ToggleButtonGroupOwnProps } from '@gild-ui/shared/props/ToggleButtonGroup'
import type { ButtonGroupProps } from '../../ButtonGroup/ButtonGroup.types'

export type {
  ToggleButtonGroupOwnerState,
  ToggleButtonGroupSlot,
  ToggleButtonGroupThemeConfig,
} from '@gild-ui/shared/props/ToggleButtonGroup'

export interface ToggleButtonGroupProps
  extends Omit<ButtonGroupProps, 'variant' | 'onChange' | 'style'>, ToggleButtonGroupOwnProps {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  /**
   * Fired with the next selection: a single value or `null` when `isExclusive`,
   * an array (possibly empty) otherwise.
   */
  onChange?: (value: NonNullable<ToggleButtonGroupOwnProps['value']> | null) => void
}
