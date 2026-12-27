import type { ChangeEvent, ReactNode } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { SwitchOwnProps, SwitchSlot } from '@gild-ui/shared/props/Switch'

export type {
  SwitchColor,
  SwitchSize,
  SwitchEdge,
  SwitchVariant,
  SwitchShape,
  SwitchOwnerState,
  SwitchSlot,
  SwitchThemeConfig,
} from '@gild-ui/shared/props/Switch'

export interface SwitchProps extends SwitchOwnProps {
  icon?: ReactNode
  checkedIcon?: ReactNode
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
  children?: ReactNode
  className?: string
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
