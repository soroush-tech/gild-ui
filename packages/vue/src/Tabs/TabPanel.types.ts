import type { SpaceProps } from '@soroush.tech/styled-system'
import type { TabPanelOwnProps } from '@gild-ui/shared/props/TabPanel'
import type { StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  TabPanelOwnerState,
  TabPanelSlot,
  TabPanelThemeConfig,
} from '@gild-ui/shared/props/TabPanel'

/** The props of `TabPanel`: its own props, the space props and `style`. The content is the default slot. */
export type TabPanelProps = TabPanelOwnProps &
  SpaceProps & {
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
    'data-testid'?: string
  }

/** The slots of the `TabPanel` component: the panel's content. */
export interface TabPanelSlots {
  default?: Slot
}
