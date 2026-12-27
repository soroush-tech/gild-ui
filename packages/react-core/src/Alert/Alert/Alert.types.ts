import type { MouseEvent, ReactNode } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { AlertOwnProps, AlertSlot } from '@gild-ui/shared/props/Alert'

export type {
  AlertSeverity,
  AlertVariant,
  AlertOwnerState,
  AlertSlot,
  AlertThemeConfig,
} from '@gild-ui/shared/props/Alert'

export interface AlertProps extends AlertOwnProps {
  /** The message. An `AlertTitle` may come first. */
  children?: ReactNode
  /** The icon before the message - the severity's by default; `false` draws none. */
  icon?: ReactNode | false
  /** What sits at the end of the alert - a button. */
  action?: ReactNode
  /** Shows a close control. */
  onClose?: (event: MouseEvent<HTMLElement>) => void
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<AlertSlot>
  'data-testid'?: string
}
