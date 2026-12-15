import { createContext } from 'react'
import type { TabValue } from '@gild-ui/shared/props/Tabs'

/** Where a view was laid out in its parent, as the platform reports it (`onLayout`). */
export interface TabLayout {
  x: number
  y: number
  width: number
  height: number
}

/** What the platform hands `onLayout`. */
export interface TabLayoutEvent {
  nativeEvent: { layout: TabLayout }
}

/**
 * Set by the phone's `Tabs`: each `Tab` tells it where it was laid out in the list, which places the
 * indicator under the selected tab and scrolls a scrolling row to it. The web measures the tabs in
 * the page instead.
 */
export const TabLayoutContext = createContext<(value: TabValue, layout: TabLayout) => void>(
  () => {}
)
