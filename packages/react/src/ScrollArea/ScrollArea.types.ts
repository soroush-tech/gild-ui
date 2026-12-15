import type { ReactNode, Ref } from 'react'
import type { SlotProps, StyleOverride } from '#overrides'
import type { ScrollAreaOwnProps, ScrollAreaSlot } from '@gild-ui/shared/props/ScrollArea'

export type {
  ScrollAreaOwnerState,
  ScrollAreaSlot,
  ScrollAreaThemeConfig,
  ScrollAxes,
} from '@gild-ui/shared/props/ScrollArea'

export interface ScrollAreaProps extends ScrollAreaOwnProps {
  /** What scrolls. */
  children: ReactNode
  /** The scrolling element - for code that reads or sets its scroll. */
  viewportRef?: Ref<HTMLDivElement>
  className?: string
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<ScrollAreaSlot>
}
