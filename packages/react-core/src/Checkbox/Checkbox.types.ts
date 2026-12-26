import type { ChangeEvent, ReactNode } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { CheckboxOwnProps, CheckboxSlot } from '@gild-ui/shared/props/Checkbox'

export type {
  CheckboxColor,
  CheckboxSize,
  CheckboxOwnerState,
  CheckboxSlot,
  CheckboxThemeConfig,
} from '@gild-ui/shared/props/Checkbox'

export interface CheckboxProps extends CheckboxOwnProps {
  /** Custom icon for the unchecked state. */
  icon?: ReactNode
  /** Custom icon for the checked state. */
  checkedIcon?: ReactNode
  /** Called when the user toggles the checkbox. */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
  children?: ReactNode
  className?: string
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
