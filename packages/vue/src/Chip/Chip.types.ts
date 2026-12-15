import type { ChipOwnProps, ChipSlot } from '@gild-ui/shared/props/Chip'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  ChipColor,
  ChipOwnerState,
  ChipShape,
  ChipSize,
  ChipSlot,
  ChipThemeConfig,
  ChipVariant,
} from '@gild-ui/shared/props/Chip'

/**
 * The props of `Chip`: its own props, its label as text, the click and delete listeners, `style` and
 * `slotProps`. The label, the icon and the avatar are slots too; `class` and the space props go on the
 * root, `data-*` and `aria-*` attributes on the body, the element the user works.
 */
export type ChipProps = ChipOwnProps & {
  /** What the chip says, as text; the `label` slot takes anything else. */
  label?: string | number
  /** Makes the chip a button: `@click`. */
  onClick?: (event: MouseEvent) => void
  /** Shows a delete control, and deletes on Backspace and Delete too: `@delete`. */
  onDelete?: (event: Event) => void
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<ChipSlot>
  'data-testid'?: string
}

/** The slots of the `Chip` component: the label, and the icon or the avatar before it. */
export interface ChipSlots {
  label?: Slot
  icon?: Slot
  avatar?: Slot
}
