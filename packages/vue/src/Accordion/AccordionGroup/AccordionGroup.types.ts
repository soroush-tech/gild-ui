import type { AccordionGroupOwnProps } from '@gild-ui/shared/props/AccordionGroup'
import type { StyleOverride } from '../../overrides'
import type { Slot } from '../../props'

export type {
  AccordionGroupOwnerState,
  AccordionGroupSlot,
  AccordionGroupThemeConfig,
  AccordionGroupVariant,
} from '@gild-ui/shared/props/AccordionGroup'

/** The props of `AccordionGroup`: its own props and `style`. The accordions are the default slot. */
export type AccordionGroupProps = AccordionGroupOwnProps & {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  'data-testid'?: string
}

/** The slots of the `AccordionGroup` component: the accordions. */
export interface AccordionGroupSlots {
  default?: Slot
}
