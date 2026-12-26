import type { ReactNode } from 'react'
import type { SpaceProps } from '@soroush.tech/styled-system'
import type { StyleOverride } from '#overrides'
import type { TabPanelOwnProps } from '@gild-ui/shared/props/TabPanel'

export type {
  TabPanelOwnerState,
  TabPanelSlot,
  TabPanelThemeConfig,
} from '@gild-ui/shared/props/TabPanel'

export interface TabPanelProps extends TabPanelOwnProps, SpaceProps {
  /** The panel's content. */
  children?: ReactNode
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  'data-testid'?: string
}
