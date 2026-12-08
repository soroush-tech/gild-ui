import type { TabScrollButtonOwnProps } from '@gild-ui/shared/props/TabScrollButton'
import type { StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  TabScrollButtonOwnerState,
  TabScrollButtonSlot,
  TabScrollButtonThemeConfig,
  TabScrollDirection,
} from '@gild-ui/shared/props/TabScrollButton'

/** The props of `TabScrollButton`: its own props and `style`. A press is the `click` event. */
export type TabScrollButtonProps = TabScrollButtonOwnProps & {
  /** Overrides the CSS of the button: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  'data-testid'?: string
}

/** The slots of the `TabScrollButton` component: what it shows - a chevron by default. */
export interface TabScrollButtonSlots {
  default?: Slot
}

/** What a `TabScrollButton` emits: `click` when it is pressed. */
export type TabScrollButtonEmits = {
  click: (event: MouseEvent) => true
}
