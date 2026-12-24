import type { ReactNode } from 'react'
import type { StyleOverride } from '#overrides'
import type { ModalCloseReason, ModalOwnProps } from '@gild-ui/shared/props/Modal'

export type {
  ModalCloseReason,
  ModalScroll,
  ModalOwnerState,
  ModalSlot,
  ModalThemeConfig,
} from '@gild-ui/shared/props/Modal'

export interface ModalProps extends ModalOwnProps {
  /** A single content element. */
  children: ReactNode
  /** Fired on Escape (top modal only) or backdrop click. */
  onClose?: (event: Event | React.SyntheticEvent, reason: ModalCloseReason) => void
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  className?: string
}
