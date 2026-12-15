import type { FabOwnProps, FabSlot } from '@gild-ui/shared/props/Fab'
import type { ButtonProps } from '../Button/Button.types'
import type { SlotProps } from '../overrides'
import type { Slot } from '../props'

export type { FabOwnerState, FabSlot, FabThemeConfig, FabVariant } from '@gild-ui/shared/props/Fab'

/**
 * The props of `Fab`: the props of `Button` it keeps, and its own. The icon is a slot, and so is the
 * label: the default slot.
 */
export type FabProps = Omit<
  ButtonProps,
  | 'variant'
  | 'shape'
  | 'loading'
  | 'loadingPosition'
  | 'fullWidth'
  | 'href'
  | 'target'
  | 'rel'
  | 'gap'
  | 'slotProps'
> &
  FabOwnProps & {
    /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. `root` is merged before `style` and `class`. */
    slotProps?: SlotProps<FabSlot>
  }

/** The slots of the `Fab` component: the content (a circular fab's icon, an extended fab's label) and an extended fab's icon. */
export interface FabSlots {
  default?: Slot
  startIcon?: Slot
}
