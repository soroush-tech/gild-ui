import { transition } from '@umber-style/motion'
import { createShouldForwardProp, props } from './shouldForwardProp'
import type { SidebarAnchor, SidebarContextValue, SidebarLayout } from '../props/Sidebar'

/** What an item reads outside a `Sidebar`. */
export const sidebarContextDefault: SidebarContextValue = {
  isOpen: false,
  anchor: 'left',
  variant: 'text',
  layout: 'inline',
  hasPanel: false,
}

/**
 * Flex's own filter, and the props of the root and the rail: a filter given to them replaces the one of
 * Flex, so the style props (`flexDirection`, `gap`, `flexShrink`) would reach the element.
 */
export const sidebarRailShouldForwardProp = createShouldForwardProp([
  ...props,
  'layout',
  'isOpen',
  'railLayout',
  'expandedWidth',
  'collapsedWidth',
  'stackedWidth',
  'anchor',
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

/** The width of the rail's column: a stacked rail's one width, else the open or the closed one. */
export const sidebarRailWidth = ({
  isOpen,
  railLayout,
  expandedWidth,
  collapsedWidth,
  stackedWidth,
}: SidebarRailStyleProps) => {
  if (railLayout === 'stacked') return stackedWidth
  return isOpen ? expandedWidth : collapsedWidth
}

/** The move of the rail's width as it opens and closes: the web's track, a phone's layout transition. */
export const sidebarRailMove = { duration: 200, easing: 'ease' } as const

/** What the root's styles read: the rail's, and the edge the rail hugs. */
export interface SidebarRootStyleProps extends SidebarRailStyleProps {
  anchor: SidebarAnchor
}

/**
 * The landmark and the shared surface: a grid of two columns, the rail's and the panel's, on the side
 * `anchor` puts them. It holds no width of its own, so it is as wide as its columns - the rail alone, or
 * the rail and the panel - which is what lets `bg` and the rest of the Flex props cover both. The rail's
 * column swaps between the two widths and the browser moves the track, so what is laid out beside the
 * sidebar follows it with no layout animation of a width; the panel's column is as wide as the panel, and
 * nothing while it is empty. A stacked rail has one width and nothing to animate.
 */
export const sidebarRootStyles = ({ anchor, ...railProps }: SidebarRootStyleProps) => {
  const isStacked = railProps.railLayout === 'stacked'
  const rail = sidebarRailWidth(railProps)
  return {
    minHeight: 0,
    display: 'grid',
    ...(anchor === 'right'
      ? { gridTemplateAreas: '"panel rail"', gridTemplateColumns: `auto ${rail}` }
      : { gridTemplateAreas: '"rail panel"', gridTemplateColumns: `${rail} auto` }),
    ...(!isStacked && {
      ...transition({ property: 'grid-template-columns', ...sidebarRailMove }),
      '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
    }),
  } as const
}

/**
 * The rail, in the root's rail column, as wide as the column at every moment of its move. Its labels
 * overflow-hide while it moves. Separate from the root so the panel beside it is not clipped with the
 * rail's labels. A stacked rail's labels are always shown. The widths are the root's to draw; the rail
 * is given them too, so a theme's `styleOverrides` reads them in its owner state.
 */
export const sidebarRailStyles = ({ railLayout }: SidebarRailStyleProps) =>
  railLayout === 'stacked'
    ? ({ gridArea: 'rail', alignItems: 'center' } as const)
    : ({ gridArea: 'rail', overflowX: 'hidden' } as const)

/**
 * The panel column - the portal target the selected item renders into, so it is always mounted
 * while `hasPanel`. `:empty` collapses it when nothing has been ported in, which spares the rail an
 * empty column without the panel having to be told whether any item holds content.
 */
export const sidebarPanelStyles = {
  gridArea: 'panel',
  flexDirection: 'column',
  minHeight: 0,
  overflow: 'auto',
  '&:empty': { display: 'none' },
} as const
