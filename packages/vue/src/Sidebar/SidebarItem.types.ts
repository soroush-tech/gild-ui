import type { SidebarItemOwnProps, SidebarItemSlot } from '@gild-ui/shared/props/SidebarItem'
import type { PressableProps } from '../Pressable/Pressable.types'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  SidebarItemOwnerState,
  SidebarItemSize,
  SidebarItemSlot,
  SidebarItemThemeConfig,
} from '@gild-ui/shared/props/SidebarItem'

/**
 * The props of `SidebarItem`: the props of the `Pressable` it is, but its feedback, and its own.
 * `click` and `select` are its emits (below).
 */
export type SidebarItemProps = Omit<
  PressableProps,
  'feedback' | 'activeOpacity' | 'size' | 'style' | keyof SidebarItemOwnProps
> &
  SidebarItemOwnProps & {
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
    style?: StyleOverride
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
    slotProps?: SlotProps<SidebarItemSlot>
  }

/**
 * The slots of the `SidebarItem` component: custom open-state content rendered instead of the label
 * text (badges, counts, ...) - or, under the enclosing `Sidebar`'s `hasPanel`, the content of the
 * panel column, shown while this item is selected.
 */
export interface SidebarItemSlots {
  default?: Slot
}

/** What a `SidebarItem` emits: `click` on a press (not while disabled), then `select`. */
export type SidebarItemEmits = {
  click: (event: MouseEvent) => true
  select: () => true
}
