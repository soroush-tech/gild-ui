import type { ModalCloseReason, ModalOwnProps } from '@gild-ui/shared/props/Modal'
import type { StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  ModalCloseReason,
  ModalOwnerState,
  ModalScroll,
  ModalSlot,
  ModalThemeConfig,
} from '@gild-ui/shared/props/Modal'

/** The props of `Modal`: its own props, and `style`. The content is the default slot. */
export type ModalProps = ModalOwnProps & {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
}

/** The slots of the `Modal` component: the content. */
export interface ModalSlots {
  default?: Slot
}

/** What a `Modal` emits: `close` on Escape (top modal only) or a backdrop click, and `update:isOpen` for `v-model:isOpen`, with `false`. */
export type ModalEmits = {
  close: (event: Event, reason: ModalCloseReason) => true
  'update:isOpen': (isOpen: boolean) => true
}
