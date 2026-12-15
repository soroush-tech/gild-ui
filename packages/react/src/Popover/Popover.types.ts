import type { ReactNode, Ref, SyntheticEvent } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { ModalCloseReason } from '../Modal/Modal.types'
import type { PopoverActions, PopoverOwnProps, PopoverSlot } from '@gild-ui/shared/props/Popover'

export type {
  PopoverActions,
  PopoverAnchorEl,
  PopoverOrigin,
  PopoverOwnerState,
  PopoverPosition,
  PopoverReference,
  PopoverSlot,
  PopoverThemeConfig,
} from '@gild-ui/shared/props/Popover'

export interface PopoverProps extends PopoverOwnProps {
  /** The content of the popover. */
  children: ReactNode
  /** Fired on Escape (top layer) or a click outside the surface. */
  onClose?: (event: Event | SyntheticEvent, reason: ModalCloseReason) => void
  /** Ref for imperative actions - currently `updatePosition()`. */
  action?: Ref<PopoverActions>
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. `root` is the surface, `positioner` the placed wrapper around it. */
  slotProps?: SlotProps<PopoverSlot>
  /** Overrides the CSS of the surface: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  className?: string
}
