import type { HTMLAttributes, ReactNode } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { NavGroupOwnProps, NavGroupSlot } from '@gild-ui/shared/props/NavGroup'

export type {
  NavGroupOwnerState,
  NavGroupSlot,
  NavGroupThemeConfig,
} from '@gild-ui/shared/props/NavGroup'

export interface NavGroupProps
  extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'style'>, NavGroupOwnProps {
  /** The group's name - a heading over its links, or the button that folds it. */
  label: ReactNode
  /** The `NavLink`s of the group - each is put in a list item of the group's list. */
  children?: ReactNode
  /** Overrides the CSS of the group: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<NavGroupSlot>
}
