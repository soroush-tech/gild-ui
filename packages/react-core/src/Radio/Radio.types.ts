import type { ChangeEvent, InputHTMLAttributes, ReactNode } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { RadioOwnProps, RadioSlot } from '@gild-ui/shared/props/Radio'

export type {
  RadioColor,
  RadioSize,
  RadioOwnerState,
  RadioSlot,
  RadioThemeConfig,
} from '@gild-ui/shared/props/Radio'

export interface RadioProps extends RadioOwnProps {
  /** Custom icon for the unchecked state. */
  icon?: ReactNode
  /** Custom icon for the checked state. */
  checkedIcon?: ReactNode
  /** Called when the user selects the radio. */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
  /** Extra props spread onto the underlying `<input>` (e.g. `tabIndex`). Explicit top-level props, `data-*` and `aria-*` too, take priority. */
  inputProps?: InputHTMLAttributes<HTMLInputElement>
  children?: ReactNode
  className?: string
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
