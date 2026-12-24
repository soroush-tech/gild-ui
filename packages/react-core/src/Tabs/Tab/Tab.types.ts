import type { ElementType, MouseEvent, ReactNode } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { TabOwnProps, TabSlot } from '@gild-ui/shared/props/Tab'

export type {
  TabIconPosition,
  TabOwnerState,
  TabSlot,
  TabThemeConfig,
} from '@gild-ui/shared/props/Tab'

export interface TabProps extends TabOwnProps {
  /** The tab's label. */
  label?: ReactNode
  /** The tab's icon, as given - its size is the icon's own (`<Icon size="sm" />`). */
  icon?: ReactNode
  /** The element the tab is rendered as. Default: `'button'`, or `'a'` with `href`. */
  as?: ElementType
  /** Fired when the tab is pressed. */
  onClick?: (event: MouseEvent<HTMLElement>) => void
  /** A control of the tab's own after its label - a kebab menu, a badge. */
  secondaryAction?: ReactNode
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<TabSlot>
  'data-testid'?: string
}
