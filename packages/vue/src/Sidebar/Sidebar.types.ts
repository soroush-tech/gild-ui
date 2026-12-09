import type { SidebarOwnProps, SidebarSlot } from '@gild-ui/shared/props/Sidebar'
import type { FlexProps } from '../Flex/Flex.types'
import type { SlotProps } from '../overrides'
import type { Slot, Tag } from '../props'

export type {
  SidebarOwnerState,
  SidebarSlot,
  SidebarThemeConfig,
} from '@gild-ui/shared/props/Sidebar'

/**
 * The props of `Sidebar`: the props of the `Flex` it is, and its own. The rail's content is the
 * default slot, and a panel rendered in place is the `panel` slot.
 */
export type SidebarProps = Omit<FlexProps, 'layout' | 'aria-label'> &
  SidebarOwnProps & {
    /**
     * Props for the panel column - any `Flex` prop, plus `as` to change its element. Overrides
     * `panelWidth` and the derived `aria-label`; its `id` and element stay owned by the rail, which
     * needs them as the port target and the `aria-controls` anchor.
     */
    panelProps?: Omit<FlexProps, 'id'> & { as?: Tag }
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. The `style` and `class` of the component are the root's and win over `slotProps.root`. */
    slotProps?: SlotProps<SidebarSlot>
  }

/**
 * The slots of the `Sidebar` component: the rail's content (`SidebarItem`s, or anything), and the
 * panel column's content rendered in place, which takes the place of `hasPanel`.
 */
export interface SidebarSlots {
  default?: Slot
  panel?: Slot
}
