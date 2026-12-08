import type { ReactNode } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { SidebarItemOwnProps, SidebarItemSlot } from '@gild-ui/shared/props/SidebarItem'
import type { PressableProps } from '../../Pressable/Pressable.types'

export type {
  SidebarItemOwnerState,
  SidebarItemSize,
  SidebarItemSlot,
  SidebarItemThemeConfig,
} from '@gild-ui/shared/props/SidebarItem'

export interface SidebarItemProps
  extends
    Omit<
      PressableProps,
      'children' | 'feedback' | 'activeOpacity' | 'size' | 'style' | 'slotProps' | 'onSelect'
    >,
    SidebarItemOwnProps {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<SidebarItemSlot>
  /**
   * Custom open-state content rendered instead of the label text (badges,
   * counts, ...) - or, under the enclosing `Sidebar`'s `hasPanel`, the content of
   * the panel column, shown while this item is selected.
   */
  children?: ReactNode
}
