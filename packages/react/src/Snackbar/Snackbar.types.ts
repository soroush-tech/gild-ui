import type { ComponentType, ReactNode, SyntheticEvent } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type {
  SnackbarCloseReason,
  SnackbarOwnProps,
  SnackbarSlot,
} from '@gild-ui/shared/props/Snackbar'
import type { TransitionProps } from '../utils/useTransition'

export type {
  SnackbarAnchorOrigin,
  SnackbarCloseReason,
  SnackbarOwnerState,
  SnackbarShape,
  SnackbarSlot,
  SnackbarThemeConfig,
} from '@gild-ui/shared/props/Snackbar'

export interface SnackbarProps extends SnackbarOwnProps {
  /** Fired when it asks to close, with why. Uncontrolled, it closes itself - but not on a click away. */
  onClose?: (event: Event | SyntheticEvent, reason: SnackbarCloseReason) => void
  /** The message. */
  message?: ReactNode
  /** What sits after the message - a button. */
  action?: ReactNode
  /** What it holds in place of the message and the action - an `Alert`. */
  children?: ReactNode
  /** The transition that shows and hides it. Default: `Grow`. */
  transition?: ComponentType<TransitionProps>
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<SnackbarSlot>
  'data-testid'?: string
}
