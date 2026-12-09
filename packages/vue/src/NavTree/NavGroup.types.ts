import type { HTMLAttributes } from 'vue'
import type { NavGroupOwnProps, NavGroupSlot } from '@gild-ui/shared/props/NavGroup'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  NavGroupOwnerState,
  NavGroupSlot,
  NavGroupThemeConfig,
} from '@gild-ui/shared/props/NavGroup'

/** The props of `NavGroup`: its own props, and the attributes and listeners of the element in Vue's form. */
export type NavGroupProps = NavGroupOwnProps &
  Omit<HTMLAttributes, keyof NavGroupOwnProps | 'style'> & {
    /** Overrides the CSS of the group: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
    style?: StyleOverride
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
    slotProps?: SlotProps<NavGroupSlot>
  }

/**
 * The slots of the `NavGroup` component: the group's name (`label`, a prop of the web) - a heading,
 * or the button that folds it - and its `NavLink`s, each put in a list item of the group's list.
 */
export interface NavGroupSlots {
  label?: Slot
  default?: Slot
}
