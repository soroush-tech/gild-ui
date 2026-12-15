import type {
  AccordionSummaryOwnProps,
  AccordionSummarySlot,
} from '@gild-ui/shared/props/AccordionSummary'
import type { SlotProps, StyleOverride } from '../../overrides'
import type { Slot } from '../../props'

export type {
  AccordionHeadingLevel,
  AccordionSummaryOwnerState,
  AccordionSummarySlot,
  AccordionSummaryThemeConfig,
} from '@gild-ui/shared/props/AccordionSummary'

/**
 * The props of `AccordionSummary`: its own props, `style` and `slotProps`. What it says is the default
 * slot, its icon the `expandIcon` slot; `class` goes on the heading, `data-*` and `aria-*` attributes
 * and the listeners on the button.
 */
export type AccordionSummaryProps = AccordionSummaryOwnProps & {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<AccordionSummarySlot>
  'data-testid'?: string
}

/** The slots of the `AccordionSummary` component: what it says, and the icon that turns as it opens. */
export interface AccordionSummarySlots {
  default?: Slot
  expandIcon?: Slot
}
