import type { StyleOverride } from '../../overrides'
import type { Slot } from '../../props'

export type {
  AccordionDetailsOwnerState,
  AccordionDetailsSlot,
  AccordionDetailsThemeConfig,
} from '@gild-ui/shared/props/AccordionDetails'

/** The props of `AccordionDetails`: `style`. What the accordion opens is the default slot; `class`, `data-*` and `aria-*` attributes go on the root. */
export interface AccordionDetailsProps {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  'data-testid'?: string
}

/** The slots of the `AccordionDetails` component: what the accordion opens. */
export interface AccordionDetailsSlots {
  default?: Slot
}
