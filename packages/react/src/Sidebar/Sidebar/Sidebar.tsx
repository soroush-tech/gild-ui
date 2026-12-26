'use client'

import { useId, useMemo, useState } from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { Flex } from '@gild-ui/react-core/Flex'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import {
  sidebarPanelStyles,
  sidebarRailShouldForwardProp,
  sidebarRailStyles,
  sidebarRootStyles,
  type SidebarRailStyleProps,
  type SidebarRootStyleProps,
} from '@gild-ui/shared/styles/Sidebar'
import type { SidebarProps } from '@gild-ui/react-core/Sidebar/Sidebar/Sidebar.types'
import { SidebarContext } from '@gild-ui/react-core/Sidebar/SidebarContext'

export type { SidebarProps } from '@gild-ui/react-core/Sidebar/Sidebar/Sidebar.types'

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
})(sidebarPanelStyles)

/**
 * A collapsible vertical icon rail: collapsed it shows icon-only items; open
 * it also shows each item's label, rendered away from the anchored edge.
 * Purely controlled via `isOpen` - pair it with a menu button wherever your
 * layout keeps one (usually the app bar). Children consume the state through
 * `SidebarContext`, and any `Flex` prop (`bg`, spacing, ...) applies to the rail.
 *
 * With `hasPanel`, the rail gains a second column and the selected item's
 * `children` render there instead of inside its row - an icon rail beside a
 * detail panel. The panel appears only when the selected item has children, and
 * is independent of `isOpen`, so a collapsed icons-only rail can sit beside an
 * open panel.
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
  // The panel's DOM node is the portal container, so it has to be state rather
  // than a ref - items need a re-render once it exists to port into it.
  const [panelNode, setPanelNode] = useState<HTMLElement | null>(null)
  // Only the selected item's label, published so the panel can be named after
  // it. The content itself is ported, never lifted.
  const [panelLabel, setPanelLabel] = useState<string | null>(null)

  // A panel given in place is not one the items port into.
  const hasPortPanel = hasPanel && panel == null

  const context = useMemo(
    () => ({
      isOpen,
      anchor,
      variant,
      layout,
      hasPanel: hasPortPanel,
      panelId,
      panelNode,
      setPanelLabel,
    }),
    [isOpen, anchor, variant, layout, hasPortPanel, panelId, panelNode]
  )

  // The panel lives inside the root, so the root's `bg` (and every other Flex
  // prop) covers both columns rather than stopping at the rail's edge. The rail
  // sits in its own element, in its own column, so the labels it clips while
  // its column moves do not clip the panel. The columns follow `anchor`,
  // putting the panel on the rail's inner side.
  const panelOverrides = mergeOverrides(
    { style: panelProps?.style, className: panelProps?.className },
    slotProps?.panel
  )

  return (
    <SidebarRoot
      as="nav"
      aria-label={ariaLabel}
      flexShrink={0}
      isOpen={isOpen}
      railLayout={layout}
      expandedWidth={expandedWidth}
      collapsedWidth={collapsedWidth}
      stackedWidth={stackedWidth}
      anchor={anchor}
      {...rest}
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
        {...slotProps?.rail}
      >
        <SidebarContext.Provider value={context}>{children}</SidebarContext.Provider>
      </SidebarRail>
      {panel != null && (
        <SidebarPanelRoot as="section" width={panelWidth} {...panelProps} {...panelOverrides}>
          {panel}
        </SidebarPanelRoot>
      )}
      {hasPortPanel && (
        <SidebarPanelRoot
          as="section"
          width={panelWidth}
          // Unnamed while empty, so an idle panel is not announced as a region.
          aria-label={panelLabel ?? undefined}
          {...panelProps}
          {...panelOverrides}
          // After the consumer's props: the rail owns these. The ref is the port
          // target and the id is what the selected item's aria-controls points at.
          ref={setPanelNode}
          id={panelId}
        />
      )}
    </SidebarRoot>
  )
}
