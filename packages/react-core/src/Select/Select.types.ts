import type { ReactNode } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { SelectOwnProps, SelectSlot, SelectValue } from '@gild-ui/shared/props/Select'
import type { IconProps } from '../Icon/Icon.types'

export type {
  SelectBackgroundToken,
  SelectColor,
  SelectOwnerState,
  SelectSize,
  SelectSlot,
  SelectTextColor,
  SelectThemeConfig,
  SelectValue,
  SelectVariant,
} from '@gild-ui/shared/props/Select'

export interface SelectProps extends SelectOwnProps {
  /** `MenuItem` children - one per option. */
  children: ReactNode
  /** Fired with the next value whenever the selection changes. */
  onChange?: (value: SelectValue) => void
  onOpen?: () => void
  onClose?: () => void
  /** Override the trigger's rendered content for the current value. */
  renderValue?: (value: SelectValue) => ReactNode
  iconProps?: Omit<IconProps, 'name'>
  className?: string
  /** Overrides the CSS of the root, the trigger: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<SelectSlot>
}
