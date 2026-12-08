import type { ComponentType, ReactNode, Ref } from 'react'
import type { SpaceProps } from '@soroush.tech/styled-system'
import type { SlotProps, StyleOverride } from '#overrides'
import type { TabValue, TabsActions, TabsOwnProps, TabsSlot } from '@gild-ui/shared/props/Tabs'
import type { TabScrollButtonProps } from '../TabScrollButton/TabScrollButton.types'

export type {
  TabValue,
  TabsActions,
  TabsOrientation,
  TabsOverflowBehavior,
  TabsOwnerState,
  TabsScrollButtons,
  TabsSlot,
  TabsThemeConfig,
  TabsVariant,
} from '@gild-ui/shared/props/Tabs'

export interface TabsProps extends TabsOwnProps, SpaceProps {
  /** `Tab`s. */
  children?: ReactNode
  /** Fired with a tab's value when it is chosen. */
  onChange?: (value: TabValue) => void
  /** Fired with a closable tab's value when its close button, a middle click or Delete closes it. Removing the tab, and picking the next selection, are the app's. */
  onTabClose?: (value: TabValue) => void
  /** Components in place of its own: `scrollButton` - a button that takes `TabScrollButton`'s props. */
  slots?: { scrollButton?: ComponentType<TabScrollButtonProps> }
  /** Before the tabs - an icon, a button, any component. The arrow keys don't reach it. */
  startContent?: ReactNode
  /** After the tabs - a toolbar, a "+" button, any component. The arrow keys don't reach it. */
  endContent?: ReactNode
  /** Imperative handle - see `TabsActions`. */
  action?: Ref<TabsActions>
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<TabsSlot>
  'data-testid'?: string
}
