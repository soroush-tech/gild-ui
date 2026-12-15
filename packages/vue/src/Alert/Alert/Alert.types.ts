import type { AlertOwnProps, AlertSlot } from '@gild-ui/shared/props/Alert'
import type { SlotProps, StyleOverride } from '../../overrides'
import type { Slot } from '../../props'

export type {
  AlertOwnerState,
  AlertSeverity,
  AlertSlot,
  AlertThemeConfig,
  AlertVariant,
} from '@gild-ui/shared/props/Alert'

/**
 * The props of `Alert`: its own props, `icon: false`, the close listener, `style` and `slotProps`. The
 * message is the default slot, and the icon and the action are slots; `class`, `data-*` and `aria-*`
 * attributes go on the root.
 */
export type AlertProps = AlertOwnProps & {
  /** `false` draws no icon; the `icon` slot draws one of the app's in place of the severity's. */
  icon?: false
  /** Shows a close control, and is called when it is pressed: `@close`. */
  onClose?: (event: MouseEvent) => void
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<AlertSlot>
  'data-testid'?: string
}

/** The slots of the `Alert` component: the message, the icon before it and the action at the end. */
export interface AlertSlots {
  default?: Slot
  icon?: Slot
  action?: Slot
}
