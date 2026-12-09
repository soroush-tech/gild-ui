'use client'

import { useContext, useEffect, type ComponentType, type MouseEvent } from 'react'
import { pressableShouldForwardProp } from '@gild-ui/shared/styles/Pressable'
import { sidebarItemShouldForwardProp } from '@gild-ui/shared/styles/SidebarItem'
import { border, layout as layoutProps, space, typography } from '@soroush.tech/styled-system'
import { BaseInline, BasePortal, BasePressable, BaseText, ColorScope } from '../base'
import { useTheme } from '../engine/styleEngine'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { Icon } from '../Icon'
import { pressableStyles, type PressableStyleProps } from '../Pressable/Pressable.styles'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { onWeb, systemParsers } from '../style/systemProps'
import { SidebarContext } from './SidebarContext'
import {
  sidebarItemLabelStyles,
  sidebarItemPillStyles,
  sidebarItemRowStyles,
  sidebarItemStyles,
  type SidebarItemLabelStyleProps,
  type SidebarItemPillStyleProps,
  type SidebarItemRowStyleProps,
  type SidebarItemStyleProps,
} from './Sidebar.styles'
import type { SidebarItemProps } from '../../../react/src/Sidebar/SidebarItem/SidebarItem.types'

// A `Pressable` of this package, as the web's item is one: the platform's pressable itself on a phone,
// so its styles follow the press, with the press feedback, the focus ring, the style props and the
// looks of `theme.components.Pressable`, then the item's own.
const ItemPressable = styled(BasePressable, {
  name: 'Pressable',
  label: 'Pressable',
  shouldForwardProp: pressableShouldForwardProp,
  systemProps: [...systemParsers([space, layoutProps, border]), ...onWeb([typography])],
})<PressableStyleProps>(...pressableStyles)

const SidebarItemRoot = styled(ItemPressable, {
  name: 'SidebarItem',
  label: 'SidebarItem',
  shouldForwardProp: (prop, isAttribute) => sidebarItemShouldForwardProp(prop) && isAttribute(prop),
  // Its sizes are the theme's density (`sm`, `md`), which `layout` would read as a width and a height.
  ownProps: ['size'],
})<SidebarItemStyleProps>(...sidebarItemStyles) as unknown as ComponentType<
  SidebarItemStyleProps & PressableStyleProps & Record<string, unknown>
>

const SidebarItemRow = styled(BaseInline, {
  label: 'SidebarItemRow',
  shouldForwardProp: (prop, isAttribute) =>
    prop !== 'anchor' && prop !== 'layout' && isAttribute(prop),
})<SidebarItemRowStyleProps>(sidebarItemRowStyles)

const isOwnProp = (prop: string) =>
  !['isSelected', 'itemVariant', 'color', 'size', 'layout'].includes(prop)

const SidebarItemPill = styled(BaseInline, {
  name: 'SidebarItem',
  slot: 'pill',
  label: 'SidebarItemPill',
  shouldForwardProp: (prop, isAttribute) => isOwnProp(prop) && isAttribute(prop),
})<SidebarItemPillStyleProps>(sidebarItemPillStyles)

const SidebarItemLabel = styled(BaseText, {
  label: 'SidebarItemLabel',
  shouldForwardProp: (prop, isAttribute) => isOwnProp(prop) && isAttribute(prop),
})<SidebarItemLabelStyleProps>(sidebarItemLabelStyles)

/**
 * One entry of a `Sidebar`: an icon pinned to the anchored edge, plus content shown while the rail is
 * open - the `label` by default, or custom `children` (on a right-anchored rail, to the icon's left).
 * A `Pressable`: a button carrying nothing but the styling declared here, or a link with `href`. Under
 * the rail's `hasPanel`, the selected item renders its `children` into the panel. Its props are
 * `@gild-ui/react`'s.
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
  as,
  href,
  disabled = false,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<SidebarItemProps>) {
  const theme = useTheme()
  const pressableDefaults = useDefaultProps('Pressable')
  const {
    isOpen,
    anchor,
    variant: railVariant,
    layout,
    hasPanel,
    panelId,
    setPanelLabel,
  } = useContext(SidebarContext)
  const itemVariant = variant ?? railVariant
  const isStacked = layout === 'stacked'
  // With a panel, the children belong to it, so the row falls back to the label.
  const ownsPanel = hasPanel && children != null
  const isPorting = ownsPanel && (isSelected ?? false)

  // Only the name is published to the rail; the content is rendered into the panel from here. The
  // cleanup runs before the next selected item's effect, so the panel keeps the newcomer's name.
  useEffect(() => {
    if (!isPorting || !setPanelLabel) return
    setPanelLabel(label)
    return () => setPanelLabel(null)
  }, [isPorting, label, setPanelLabel])

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    onClick?.(event)
    onSelect?.()
  }

  // The colour of the icon and the label: the web's inherit the row's; a phone's are given it.
  const tone = isSelected ? theme.palette[color].main : theme.text.primary
  const own = ownsPanel ? null : children
  const content =
    own == null || typeof own === 'string' || typeof own === 'number' ? (
      <SidebarItemLabel size={size} layout={layout} isSelected={isSelected}>
        {own ?? label}
      </SidebarItemLabel>
    ) : (
      own
    )

  return (
    <>
      <SidebarItemRoot
        as={as ?? (href === undefined ? 'div' : 'a')}
        href={href}
        // `plain` has no press feedback, as it has no hover wash; a stacked item's is on its pill.
        feedback={itemVariant === 'plain' || isStacked ? 'none' : 'highlight'}
        color={color}
        activeOpacity={pressableDefaults.activeOpacity ?? 0.7}
        isDisabled={disabled}
        disabled={disabled}
        size={size}
        itemVariant={itemVariant}
        isSelected={isSelected}
        anchor={anchor}
        layout={layout}
        aria-label={label}
        aria-pressed={isSelected ?? false}
        // An item that drives the panel is a disclosure too: `aria-controls` names the panel while
        // this item shows its content there.
        {...(ownsPanel && {
          'aria-expanded': isSelected ?? false,
          'aria-controls': isPorting ? panelId : undefined,
        })}
        onClick={handleClick}
        {...rest}
        {...mergeOverrides(slotProps?.root, { style, className })}
      >
        <ColorScope color={tone}>
          <SidebarItemRow anchor={anchor} layout={layout}>
            {isStacked ? (
              <SidebarItemPill
                data-sidebar-pill
                color={color}
                isSelected={isSelected}
                itemVariant={itemVariant}
                {...mergeOverrides(slotProps?.pill)}
              >
                <Icon name={icon} size="1.5rem" color="inherit" />
              </SidebarItemPill>
            ) : (
              <Icon name={icon} size="1.25rem" color="inherit" />
            )}
            {(isStacked || isOpen) && content}
          </SidebarItemRow>
        </ColorScope>
      </SidebarItemRoot>
      {/* Rendered into the panel rather than lifted, so the content stays declared here. */}
      {isPorting && <BasePortal host={panelId}>{children}</BasePortal>}
    </>
  )
}
