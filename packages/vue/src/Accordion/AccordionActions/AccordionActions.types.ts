import type { StyleOverride } from '../../overrides'
import type { Slot } from '../../props'

export type {
  AccordionActionsOwnerState,
  AccordionActionsSlot,
  AccordionActionsThemeConfig,
} from '@gild-ui/shared/props/AccordionActions'

/** The props of `AccordionActions`: `style`. The buttons at the foot of the region are the default slot; `class`, `data-*` and `aria-*` attributes go on the root. */
export interface AccordionActionsProps {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  'data-testid'?: string
}

/** The slots of the `AccordionActions` component: the buttons at the foot of the region. */
export interface AccordionActionsSlots {
  default?: Slot
}
