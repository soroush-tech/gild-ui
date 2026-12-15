import type { FabMenuItemOmittedProps } from '@gild-ui/shared/props/FabMenuItem'
import type { FabProps } from '../Fab/Fab.types'
import type { Slot } from '../props'

/** The props of `FabMenuItem`: those of `Fab` but its shape and size, which are the menu's. */
export type FabMenuItemProps = Omit<FabProps, FabMenuItemOmittedProps>

/** The slots of the `FabMenuItem` component: what it says, its name, and an icon before it. */
export interface FabMenuItemSlots {
  default?: Slot
  icon?: Slot
}
