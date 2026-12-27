'use client'

import { useContext, useEffect, type MouseEvent } from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { Flex } from '@gild-ui/react-core/Flex'
import { Icon } from '#src/Icon'
import { Portal } from '#src/Portal'
import { Pressable } from '#src/Pressable'
import { Typography } from '@gild-ui/react-core/Typography'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import {
  sidebarItemPillShouldForwardProp,
  sidebarItemPillStyles,
  sidebarItemShouldForwardProp,
  sidebarItemStyles,
  type SidebarItemPillStyleProps,
  type SidebarItemRootStyleProps,
} from '@gild-ui/shared/styles/SidebarItem'
import type { SidebarItemProps } from '@gild-ui/react-core/Sidebar/SidebarItem/SidebarItem.types'
import { SidebarContext } from '@gild-ui/react-core/Sidebar/SidebarContext'

export type { SidebarItemProps } from '@gild-ui/react-core/Sidebar/SidebarItem/SidebarItem.types'

const SidebarItemRoot = styled(Pressable, {
  name: 'SidebarItem',
  label: 'SidebarItem',
  shouldForwardProp: sidebarItemShouldForwardProp,
})<SidebarItemRootStyleProps>(...sidebarItemStyles)

const SidebarItemPill = styled('span', {
  name: 'SidebarItem',
  slot: 'pill',
  label: 'SidebarItemPill',
  shouldForwardProp: sidebarItemPillShouldForwardProp,
})<Omit<SidebarItemPillStyleProps, 'theme'>>(sidebarItemPillStyles)

/**
 * One entry of a `Sidebar`: an icon pinned to the anchored edge, plus content
 * shown while the rail is open - the `label` by default, or custom `children`
 * (on a right-anchored rail the content renders to the icon's left). Built on
 * `Pressable`, so it is a real button carrying nothing but the styling declared
 * here - no inherited uppercase, weight, or tracking.
 */
export function SidebarItem({
  icon,
  label,
  variant,
  size = 'sm',
  color = 'primary',
  children,
  onSelect,
  onClick,
  isSelected,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<SidebarItemProps>) {
  const {
    isOpen,
    anchor,
    variant: railVariant,
    layout,
    hasPanel,
    panelId,
    panelNode,
    setPanelLabel,
  } = useContext(SidebarContext)
  const resolvedVariant = variant ?? railVariant
  const isStacked = layout === 'stacked'
  // With a panel, children belong to it, so the row falls back to the label.
  const ownsPanel = hasPanel && children != null
  const isPorting = ownsPanel && (isSelected ?? false)

  // Only the name is published upward - the content is ported, not lifted. The
  // cleanup runs before the newly selected item's effect, so handing the panel
  // from one item to the next leaves the winner's label in place.
  useEffect(() => {
    if (!isPorting || !setPanelLabel) {
      return
    }
    setPanelLabel(label)
    return () => setPanelLabel(null)
  }, [isPorting, label, setPanelLabel])

  // HTMLElement, not HTMLButtonElement: Pressable renders a div by default, and
  // `as` can make it any tag - matching the handler type Pressable itself uses.
  const handleClick = (event: MouseEvent<HTMLElement>) => {
    onClick?.(event)
    onSelect?.()
  }

  return (
    <>
      <SidebarItemRoot
        // plain refuses press feedback too, matching its lack of a hover fill; a stacked item's
        // feedback is on its pill.
        feedback={resolvedVariant === 'plain' || isStacked ? 'none' : 'highlight'}
        color={color}
        size={size}
        itemVariant={resolvedVariant}
        isSelected={isSelected}
        anchor={anchor}
        layout={layout}
        aria-label={label}
        aria-pressed={isSelected ?? false}
        // An item driving a panel is a disclosure too. aria-controls points at the
        // panel only while this item is porting into it - the element stays
        // mounted either way, but collapses when empty.
        {...(ownsPanel && {
          'aria-expanded': isSelected ?? false,
          'aria-controls': isPorting ? panelId : undefined,
        })}
        onClick={handleClick}
        {...rest}
        {...mergeOverrides(slotProps?.root, { style, className })}
      >
        {isStacked ? (
          <Flex as="span" flexDirection="column" alignItems="center" gap={0.5} flexShrink={0}>
            <SidebarItemPill
              data-sidebar-pill
              color={color}
              isSelected={isSelected}
              itemVariant={resolvedVariant}
              {...slotProps?.pill}
            >
              <Icon name={icon} size="1.5rem" color="inherit" />
            </SidebarItemPill>
            {(ownsPanel ? null : children) ?? (
              <Typography as="span" variant="inherit" m={0}>
                {label}
              </Typography>
            )}
          </Flex>
        ) : (
          <Flex
            as="span"
            flexDirection={anchor === 'right' ? 'row-reverse' : 'row'}
            alignItems="center"
            gap={2}
            // Nothing wraps now, so mid-transition the content is wider than the rail.
            // Left shrinkable, the flex line would compress and squeeze `Icon` - which
            // sets width/height but no flex-shrink - off its position. Pinned, the
            // content keeps its natural width and Sidebar's overflowX clips it instead.
            flexShrink={0}
          >
            <Icon name={icon} size="1.25rem" color="inherit" />
            {isOpen &&
              ((ownsPanel ? null : children) ?? (
                <Typography as="span" variant="inherit" m={0}>
                  {label}
                </Typography>
              ))}
          </Flex>
        )}
      </SidebarItemRoot>
      {/* Ported rather than lifted, so the panel's content stays declared -
          and mounted - here: the context, state, and handlers it closes over are
          this item's, however deeply the item itself is nested in the rail. */}
      {isPorting && panelNode && <Portal container={panelNode}>{children}</Portal>}
    </>
  )
}
