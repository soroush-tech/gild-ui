import type { HTMLAttributes } from 'vue'
import type {
  DrawerCloseReason,
  DrawerOwnProps,
  DrawerToggleOwnProps,
} from '@gild-ui/shared/props/Drawer'
import type { ButtonProps, ButtonSlots } from '../Button/Button.types'
import type { StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  DrawerAnchor,
  DrawerCloseReason,
  DrawerOwnerState,
  DrawerSlot,
  DrawerThemeConfig,
} from '@gild-ui/shared/props/Drawer'

/** The props of `Drawer`: its own props, and the attributes of the panel in Vue's form. */
export type DrawerProps = DrawerOwnProps &
  Omit<HTMLAttributes, keyof DrawerOwnProps | 'style'> & {
    /** Overrides the CSS of the panel: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
  }

/** The slots of the `Drawer` component: its content. */
export interface DrawerSlots {
  default?: Slot
}

/** What a `Drawer` emits when it closes by itself (Escape, a click outside, its toggle): `close`, and `update:isOpen` for `v-model:isOpen`, with `false`. */
export type DrawerEmits = {
  close: (event: Event, reason: DrawerCloseReason) => true
  'update:isOpen': (isOpen: boolean) => true
}

/** The props of `DrawerToggle`: which drawer it opens and closes, and every `Button` prop but `href`. */
export type DrawerToggleProps = Omit<ButtonProps, 'href' | keyof DrawerToggleOwnProps> &
  DrawerToggleOwnProps

/** The slots of the `DrawerToggle` component: a `Button`'s. */
export type DrawerToggleSlots = ButtonSlots
