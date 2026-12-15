import type { LayoutProps, SpaceProps } from '@soroush.tech/styled-system'
import type { ComponentConfig } from '../theme/themes'

/** Which way a thumb runs: down the end edge, or along the bottom. */
export type ScrollAxis = 'y' | 'x'

/** Which ways it scrolls. */
export type ScrollAxes = ScrollAxis | 'both'

/** ScrollArea's own props. Each platform adds the content, the viewport's ref, `className`, `style` and `slotProps`. */
export interface ScrollAreaOwnProps
  extends
    SpaceProps,
    Pick<LayoutProps, 'width' | 'minWidth' | 'maxWidth' | 'height' | 'minHeight' | 'maxHeight'> {
  /** Which ways it scrolls. Default: `'y'`. */
  axes?: ScrollAxes
  /**
   * `0` puts the scrolling box in the tab order, so the keys scroll it - for content with nothing
   * focusable in it. Default: none.
   */
  tabIndex?: 0
  /** Names the scrolling box, as a `region`. Every `aria-*` and `data-*` goes to the scrolling box too. */
  'aria-label'?: string
  'aria-labelledby'?: string
  'data-testid'?: string
}

/** The defaults a theme may set for every `ScrollArea`. */
export interface ScrollAreaOwnerState {
  axes?: ScrollAxes
}

/** The slots of ScrollArea a theme can style with `styleOverrides`. */
export type ScrollAreaSlot = 'root' | 'viewport' | 'track' | 'thumb'

/** What `theme.components.ScrollArea` takes. */
export type ScrollAreaThemeConfig = ComponentConfig<ScrollAreaOwnerState, ScrollAreaSlot>
