import { useLayoutTransition } from '@umber-style/motion/react-native/layout'
import { useId, useMemo, useState, type ReactNode } from 'react'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { Flex } from '@gild-ui/react-core/Flex'
import { SidebarContext } from '@gild-ui/react-core/Sidebar/SidebarContext'
import {
  sidebarRailMove,
  sidebarRailShouldForwardProp,
  type SidebarRailStyleProps,
} from '@gild-ui/shared/styles/Sidebar'
import type { SidebarProps } from '@gild-ui/react-core/Sidebar/Sidebar/Sidebar.types'
import { useReducedMotion } from '../transition/motion'
import { SidebarPanelContext, type SidebarPanel } from './SidebarPanelContext'

// The phone's Sidebar, over the same props as the web's: a row of the platform `View` - the rail, and
// the panel beside it on its inner side - named for the screen reader. The rail takes its width at
// once, and the platform animates the change of the frames it moves (`useLayoutTransition`): the root,
// as wide as the rail and the panel, the rail and the panel, over one time, so the rail never draws
// outside the root. A phone has no element to port the selected item's content into: the item hands its
// content and name to the rail, which draws them in the panel.

const SidebarRoot = styled(Flex, { name: 'Sidebar', label: 'Sidebar' })({ minHeight: 0 })

// A phone clips both axes at once: an inline rail clips the labels it has no room for while closed.
const SidebarRail = styled(Flex, {
  name: 'Sidebar',
  slot: 'rail',
  label: 'SidebarRail',
  shouldForwardProp: sidebarRailShouldForwardProp,
})<SidebarRailStyleProps>(
  ({ isOpen, railLayout, expandedWidth, collapsedWidth, stackedWidth }: SidebarRailStyleProps) =>
    railLayout === 'stacked'
      ? { width: stackedWidth, alignItems: 'center' }
      : { width: isOpen ? expandedWidth : collapsedWidth, overflow: 'hidden' }
)

const SidebarPanelRoot = styled(Flex, { name: 'Sidebar', slot: 'panel', label: 'SidebarPanel' })({
  flexDirection: 'column',
  minHeight: 0,
  overflow: 'hidden',
})

interface PanelEntry {
  key: string
  label: string
  content: ReactNode
}

/**
 * A collapsible vertical icon rail: collapsed it shows icon-only items; open it also shows each
 * item's label, drawn away from the anchored edge. Purely controlled via `isOpen`. With `hasPanel`,
 * the selected item's `children` are drawn in a second column beside the rail; `panel` is a panel
 * drawn in place.
 */
export function Sidebar({
  children,
  isOpen = false,
  anchor = 'left',
  variant = 'text',
  layout = 'inline',
  expandedWidth = '14rem',
  collapsedWidth = '3.5rem',
  stackedWidth = '5.5rem',
  hasPanel = false,
  panel,
  panelWidth = '18rem',
  panelProps,
  slotProps,
  style,
  className,
  'aria-label': ariaLabel,
  ...rest
}: Readonly<SidebarProps>) {
  const panelId = useId()
  const isReduced = useReducedMotion()
  const [entry, setEntry] = useState<PanelEntry | null>(null)
  // A panel given in place is not one the items hand their content to.
  const hasPortPanel = hasPanel && panel == null

  const context = useMemo(
    () => ({ isOpen, anchor, variant, layout, hasPanel: hasPortPanel, panelId }),
    [isOpen, anchor, variant, layout, hasPortPanel, panelId]
  )
  // Stable, so an item that hands its content over is not drawn again for it.
  const panelChannel = useMemo<SidebarPanel>(
    () => ({
      show: (key, label, content) => setEntry({ key, label, content }),
      hide: (key) => setEntry((current) => (current?.key === key ? null : current)),
    }),
    []
  )

  // The width moves as the web's rail column does; a stacked rail has one width and nothing to animate.
  // Under its own name, as a Flex's `layout` is the page frame; the binding gives it to the view as
  // `layout`. Optional: an app with no motion driver sees the width change at once, and is not warned.
  const layoutTransition = useLayoutTransition({
    prop: 'layoutTransition',
    duration: isReduced || layout === 'stacked' ? 0 : sidebarRailMove.duration,
    easing: sidebarRailMove.easing,
    isOptional: true,
  })

  // A phone has one kind of view.
  const { as: _as, style: _style, className: _className, ...panelRest } = panelProps ?? {}
  const panelOverrides = mergeOverrides(
    { style: panelProps?.style, className: panelProps?.className },
    slotProps?.panel
  )

  return (
    <SidebarRoot
      aria-label={ariaLabel}
      flexDirection={anchor === 'right' ? 'row-reverse' : 'row'}
      flexShrink={0}
      {...rest}
      {...layoutTransition}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      <SidebarRail
        flexDirection="column"
        gap={1}
        flexShrink={0}
        isOpen={isOpen}
        railLayout={layout}
        expandedWidth={expandedWidth}
        collapsedWidth={collapsedWidth}
        stackedWidth={stackedWidth}
        {...layoutTransition}
        {...mergeOverrides(slotProps?.rail)}
      >
        <SidebarContext.Provider value={context}>
          <SidebarPanelContext.Provider value={hasPortPanel ? panelChannel : null}>
            {children}
          </SidebarPanelContext.Provider>
        </SidebarContext.Provider>
      </SidebarRail>
      {panel != null && (
        <SidebarPanelRoot
          width={panelWidth}
          {...panelRest}
          {...layoutTransition}
          {...panelOverrides}
        >
          {panel}
        </SidebarPanelRoot>
      )}
      {/* Drawn only while an item shows its content: the web's empty panel takes no room. */}
      {hasPortPanel && entry !== null && (
        <SidebarPanelRoot
          aria-label={entry.label}
          width={panelWidth}
          {...panelRest}
          {...layoutTransition}
          {...panelOverrides}
          id={panelId}
        >
          {entry.content}
        </SidebarPanelRoot>
      )}
    </SidebarRoot>
  )
}
