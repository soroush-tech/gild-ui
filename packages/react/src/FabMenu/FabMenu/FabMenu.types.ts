import type { ReactNode, SyntheticEvent } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { FabMenuOwnProps, FabMenuSlot } from '@gild-ui/shared/props/FabMenu'

export type {
  FabMenuAlign,
  FabMenuDirection,
  FabMenuOwnerState,
  FabMenuSlot,
  FabMenuThemeConfig,
} from '@gild-ui/shared/props/FabMenu'

export interface FabMenuProps extends FabMenuOwnProps {
  /** The `FabMenuItem`s. */
  children?: ReactNode
  /** The trigger's icon while closed. Default: an add icon. */
  icon?: ReactNode
  /** The trigger's icon while open. Default: a close icon. */
  closeIcon?: ReactNode
  /** A label for the trigger, which makes it an extended `Fab`. Without it, it is a circle. */
  label?: ReactNode
  /** Names a trigger with no label - the same open or closed: `aria-expanded` says which. */
  'aria-label'?: string
  /** Fired when it asks to open. */
  onOpen?: (event: SyntheticEvent | Event) => void
  /** Fired when it asks to close - on Escape, a press away, or an item chosen. */
  onClose?: (event: SyntheticEvent | Event) => void
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<FabMenuSlot>
  'data-testid'?: string
}
