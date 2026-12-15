import type { StyleOverride } from '../../overrides'
import type { Slot } from '../../props'

export type {
  AlertTitleOwnerState,
  AlertTitleSlot,
  AlertTitleThemeConfig,
} from '@gild-ui/shared/props/AlertTitle'

/** The props of `AlertTitle`: `style`. The title is the default slot; `class`, `data-*` and `aria-*` attributes go on the root. */
export interface AlertTitleProps {
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  'data-testid'?: string
}

/** The slots of the `AlertTitle` component: the title. */
export interface AlertTitleSlots {
  default?: Slot
}
