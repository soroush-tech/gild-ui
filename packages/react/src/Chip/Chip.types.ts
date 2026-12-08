import type { MouseEvent, ReactNode, SyntheticEvent } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { ChipOwnProps, ChipSlot } from '@gild-ui/shared/props/Chip'

export type {
  ChipVariant,
  ChipColor,
  ChipSize,
  ChipShape,
  ChipOwnerState,
  ChipSlot,
  ChipThemeConfig,
} from '@gild-ui/shared/props/Chip'

export interface ChipProps extends ChipOwnProps {
  /** What the chip says. */
  label?: ReactNode
  /** An icon before the label. An `avatar` takes its place. */
  icon?: ReactNode
  /** An avatar before the label. */
  avatar?: ReactNode
  /** Makes the chip a button. */
  onClick?: (event: MouseEvent<HTMLElement>) => void
  /** Shows a delete control, and deletes on Backspace and Delete too. */
  onDelete?: (event: SyntheticEvent) => void
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<ChipSlot>
  'data-testid'?: string
}
