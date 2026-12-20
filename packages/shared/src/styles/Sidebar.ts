import { transition } from '@umber-style/motion'
import { createShouldForwardProp, props } from './shouldForwardProp'
import type { SidebarContextValue, SidebarLayout } from '../props/Sidebar'

/** What an item reads outside a `Sidebar`. */
export const sidebarContextDefault: SidebarContextValue = {
  isOpen: false,
  anchor: 'left',
  variant: 'text',
  layout: 'inline',
  hasPanel: false,
}

/**
 * The landmark and the shared surface. It holds no width of its own, so it is sized by what it
 * contains - the rail alone, or the rail plus the panel - which is what lets `bg` and the rest of the
 * Flex props cover both columns.
 */
export const sidebarRootStyles = { minHeight: 0 } as const

/**
 * Flex's own filter, and the rail's props: a filter given to the rail replaces the one of Flex, so
 * the style props (`flexDirection`, `gap`, `flexShrink`) would reach the element.
 */
export const sidebarRailShouldForwardProp = createShouldForwardProp([
  ...props,
  'layout',
  'isOpen',
  'railLayout',
  'expandedWidth',
  'collapsedWidth',
  'stackedWidth',
])

/**
 * What the rail's styles read. Not `layout`: on a Flex that is the page layout grid, which would
 * frame the rail at every breakpoint.
 */
export interface SidebarRailStyleProps {
  isOpen?: boolean
  railLayout: SidebarLayout
  expandedWidth?: string
  collapsedWidth?: string
  stackedWidth?: string
}

/**
 * The animating rail. Width swaps between the two fixed values so the transition interpolates;
 * labels overflow-hide while it moves. Separate from the root so the panel beside it is not clipped
 * by the rail's own width. A stacked rail has one width and nothing to animate: its labels are
 * always shown.
 */
export const sidebarRailStyles = ({
  isOpen,
  railLayout,
  expandedWidth,
  collapsedWidth,
  stackedWidth,
}: SidebarRailStyleProps) =>
  railLayout === 'stacked'
    ? ({ width: stackedWidth, alignItems: 'center' } as const)
    : ({
        width: isOpen ? expandedWidth : collapsedWidth,
        // oxlint-disable-next-line umber-style/no-layout-animation -- a push sidebar's rail changes the width the content is laid out in; no transform does that
        ...transition({ property: 'width', duration: 200, easing: 'ease' }),
        overflowX: 'hidden',
        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
      } as const)

/**
 * The panel column - the portal target the selected item renders into, so it is always mounted
 * while `hasPanel`. `:empty` collapses it when nothing has been ported in, which spares the rail an
 * empty column without the panel having to be told whether any item holds content.
 */
export const sidebarPanelStyles = {
  flexDirection: 'column',
  minHeight: 0,
  overflow: 'auto',
  '&:empty': { display: 'none' },
} as const
