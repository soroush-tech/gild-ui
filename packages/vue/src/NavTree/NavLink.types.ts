import type { AnchorHTMLAttributes } from 'vue'
import type { NavLinkOwnProps, NavLinkSlot } from '@gild-ui/shared/props/NavLink'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot, Tag } from '../props'

export type {
  NavLinkOwnerState,
  NavLinkSlot,
  NavLinkThemeConfig,
} from '@gild-ui/shared/props/NavLink'

/**
 * The props of `NavLink`: its own props, the attributes and listeners of an anchor in Vue's form, and
 * `as`, the element it renders: `'a'` by default, or a router's link component.
 */
export type NavLinkProps = NavLinkOwnProps &
  Omit<AnchorHTMLAttributes, keyof NavLinkOwnProps | 'style'> & {
    /** The element to render: `'a'` by default, or a router's link component (`RouterLink`). */
    as?: Tag
    /** Overrides the CSS of the link: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
    style?: StyleOverride
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
    slotProps?: SlotProps<NavLinkSlot>
  }

/** The slots of the `NavLink` component: the name of the page, and a short note beside it (`note`, a prop of the web). */
export interface NavLinkSlots {
  default?: Slot
  note?: Slot
}
