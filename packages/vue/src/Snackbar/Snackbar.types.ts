import type { Component, HTMLAttributes } from 'vue'
import type {
  SnackbarCloseReason,
  SnackbarOwnProps,
  SnackbarSlot,
} from '@gild-ui/shared/props/Snackbar'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  SnackbarAnchorOrigin,
  SnackbarCloseReason,
  SnackbarOwnerState,
  SnackbarShape,
  SnackbarSlot,
  SnackbarThemeConfig,
} from '@gild-ui/shared/props/Snackbar'

/**
 * The props of `Snackbar`: its own props, the transition, and the `data-*` and `aria-*` of the
 * `status` in Vue's form. The message, the action and the content in their place are slots.
 */
export type SnackbarProps = SnackbarOwnProps &
  Omit<HTMLAttributes, keyof SnackbarOwnProps | 'style'> & {
    /** The transition that shows and hides it: a component that takes `isShown` and emits `exited`. Default: `Grow`. */
    transition?: Component
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
    style?: StyleOverride
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
    slotProps?: SlotProps<SnackbarSlot>
    'data-testid'?: string
  }

/** The slots of the `Snackbar` component: the message, the action after it, or the content in their place. */
export interface SnackbarSlots {
  /** What it holds in place of the message and the action - an `Alert`. */
  default?: Slot
  /** The message. */
  message?: Slot
  /** What sits after the message - a button. */
  action?: Slot
}

/** What a `Snackbar` emits: `close` with why it asks to, and `update:isOpen` for `v-model:isOpen`, with `false` (not on a click away). */
export type SnackbarEmits = {
  close: (event: Event, reason: SnackbarCloseReason) => true
  'update:isOpen': (isOpen: boolean) => true
}
