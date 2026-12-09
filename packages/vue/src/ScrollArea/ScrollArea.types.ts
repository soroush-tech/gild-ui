import type { Ref } from 'vue'
import type { ScrollAreaOwnProps, ScrollAreaSlot } from '@gild-ui/shared/props/ScrollArea'
import type { SlotProps, StyleOverride } from '../overrides'
import type { Slot } from '../props'

export type {
  ScrollAreaOwnerState,
  ScrollAreaSlot,
  ScrollAreaThemeConfig,
  ScrollAxes,
} from '@gild-ui/shared/props/ScrollArea'

/**
 * The props of `ScrollArea`: its own props, and the viewport's ref. `class` and the style props go
 * to the root; `data-*`, `aria-*` and the listeners to the scrolling box.
 */
export type ScrollAreaProps = ScrollAreaOwnProps & {
  /**
   * The scrolling element - for code that reads or sets its scroll: a ref, or a function called with
   * it (and with `null` when it goes).
   */
  viewportRef?: Ref<HTMLElement | null> | ((element: HTMLElement | null) => void)
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<ScrollAreaSlot>
}

/** The slots of the `ScrollArea` component: what scrolls. */
export interface ScrollAreaSlots {
  default?: Slot
}
