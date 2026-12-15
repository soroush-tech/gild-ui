import type { HTMLAttributes } from 'vue'
import type { ModalCloseReason } from '@gild-ui/shared/props/Modal'
import type { PopoverOwnProps, PopoverSlot } from '@gild-ui/shared/props/Popover'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'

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

/**
 * The props of `Popover`: its own props, and the attributes of the surface in Vue's form (`class`,
 * `aria-*`, `data-*`, a `role`). The content is the default slot; `action` is the component's
 * `updatePosition`, which its template ref exposes.
 */
export type PopoverProps = PopoverOwnProps &
  Omit<HTMLAttributes, keyof PopoverOwnProps | 'style'> & {
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. `root` is the surface, `positioner` the placed wrapper around it. */
    slotProps?: SlotProps<PopoverSlot>
    /** Overrides the CSS of the surface: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
    style?: StyleOverride
  }

/** The slots of the `Popover` component: its content. */
export interface PopoverSlots {
  default?: Slot
}

/** What a `Popover` emits: `close` on Escape or a click outside the surface, and `update:open` for `v-model:open`, with `false`. */
export type PopoverEmits = {
  close: (event: Event, reason: ModalCloseReason) => true
  'update:open': (open: boolean) => true
}
