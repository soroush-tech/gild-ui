'use client'

import { useId, useMemo, useState } from 'react'
import {
  sidebarRailMove,
  sidebarRailShouldForwardProp,
  type SidebarRailStyleProps,
  type SidebarRootStyleProps,
} from '@gild-ui/shared/styles/Sidebar'
import { REDUCED_MOTION_QUERY } from '@gild-ui/shared/styles/Transition'
import { PortalHost } from '../base'
import { useLayoutTransition, useMediaQuery } from '../engine/styleEngine'
import { Flex } from '../Flex'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { SidebarContext } from './SidebarContext'
import {
  sidebarPanelStyles,
  sidebarRailStyles,
  sidebarRootStyles,
  type SidebarPanelStyleProps,
} from './Sidebar.styles'
import type { SidebarProps } from '@gild-ui/react-core/Sidebar/Sidebar/Sidebar.types'

const SidebarRoot = styled(Flex, {
  name: 'Sidebar',
  label: 'Sidebar',
  shouldForwardProp: sidebarRailShouldForwardProp,
})<SidebarRootStyleProps>(sidebarRootStyles)

const SidebarRail = styled(Flex, {
  name: 'Sidebar',
  slot: 'rail',
  label: 'SidebarRail',
  shouldForwardProp: sidebarRailShouldForwardProp,
})<SidebarRailStyleProps>(sidebarRailStyles)

const SidebarPanelRoot = styled(Flex, {
  name: 'Sidebar',
  slot: 'panel',
  label: 'SidebarPanel',
  shouldForwardProp: (prop, isAttribute) => prop !== 'isEmpty' && isAttribute(prop),
})<SidebarPanelStyleProps>(sidebarPanelStyles)

/**
 * A collapsible vertical icon rail: collapsed it shows icon-only items; open it also shows each item's
 * label, away from the anchored edge. Purely controlled via `isOpen`. With `hasPanel`, the rail gains a
 * second column, which shows the selected item's `children`: the item renders them into it (a named
 * `PortalHost`), so they keep the item's context on the web. The panel takes no room while no item
 * shows its content. `panel` is a panel rendered in place. Its props are `@gild-ui/react`'s.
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
  // The id of the panel, which the selected item's `aria-controls` names, and the name of its host.
  const panelId = useId()
  // The label of the item that shows its content in the panel, which names it; none while it is empty.
  const [panelLabel, setPanelLabel] = useState<string | null>(null)
  // A panel given in place is not one the items render into.
  const hasPortPanel = hasPanel && panel == null
  const isReduced = useMediaQuery(REDUCED_MOTION_QUERY)
  // A phone animates the change of the frames the rail's width moves, over the time of the web's track:
  // the root, the rail and the panel, so the rail never draws outside the root (none on the web, whose
  // track moves). A stacked rail has one width and nothing to animate. Under its own name, as a Flex's
  // `layout` is the page frame; the binding gives it to the view as `layout`. Optional: an app with no
  // motion driver sees the width change at once, and is not warned.
  const layoutTransition = useLayoutTransition({
    prop: 'layoutTransition',
    duration: isReduced || layout === 'stacked' ? 0 : sidebarRailMove.duration,
    easing: sidebarRailMove.easing,
    isOptional: true,
  })

  const context = useMemo(
    () => ({
      isOpen,
      anchor,
      variant,
      layout,
      hasPanel: hasPortPanel,
      panelId,
      setPanelLabel,
    }),
    [isOpen, anchor, variant, layout, hasPortPanel, panelId]
  )

  // The panel is inside the root, so the root's `bg` and its other Flex props cover both columns. The
  // rail is an element of its own, so its width does not clip the panel; the row (the web's columns)
  // follows `anchor`.
  const panelOverrides = mergeOverrides(
    { style: panelProps?.style, className: panelProps?.className },
    slotProps?.panel
  )

  return (
    <SidebarRoot
      as="nav"
      aria-label={ariaLabel}
      flexDirection={anchor === 'right' ? 'row-reverse' : 'row'}
      flexShrink={0}
      isOpen={isOpen}
      railLayout={layout}
      expandedWidth={expandedWidth}
      collapsedWidth={collapsedWidth}
      stackedWidth={stackedWidth}
      anchor={anchor}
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
        <SidebarContext.Provider value={context}>{children}</SidebarContext.Provider>
      </SidebarRail>
      {panel != null && (
        <SidebarPanelRoot
          as="section"
          width={panelWidth}
          isEmpty={false}
          {...panelProps}
          {...layoutTransition}
          {...panelOverrides}
        >
          {panel}
        </SidebarPanelRoot>
      )}
      {hasPortPanel && (
        <SidebarPanelRoot
          as="section"
          width={panelWidth}
          isEmpty={panelLabel === null}
          // Unnamed while empty, so an idle panel is not announced as a region.
          aria-label={panelLabel ?? undefined}
          {...panelProps}
          {...layoutTransition}
          {...panelOverrides}
          // After the consumer's props: the rail owns the id, which the selected item's `aria-controls` names.
          id={panelId}
        >
          <PortalHost name={panelId} />
        </SidebarPanelRoot>
      )}
    </SidebarRoot>
  )
}
