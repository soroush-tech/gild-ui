import { createElement, useContext, useEffect, useId } from 'react'
import { Linking } from 'react-native'
import { alpha, at, state } from '@umber-style/react-native'
import { get, layout, type LayoutProps } from '@soroush.tech/styled-system'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { SidebarContext } from '@gild-ui/react-core/Sidebar/SidebarContext'
import { iconData } from '@gild-ui/shared/icons/icons'
import { sidebarItemJustify } from '@gild-ui/shared/styles/SidebarItem'
import type { PressableColor } from '@gild-ui/shared/props/Pressable'
import type {
  SidebarAnchor,
  SidebarItemVariant,
  SidebarLayout,
} from '@gild-ui/shared/props/Sidebar'
import type { SidebarItemSize } from '@gild-ui/shared/props/SidebarItem'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import type { SidebarItemProps } from '@gild-ui/react-core/Sidebar/SidebarItem/SidebarItem.types'
import { icons } from '../Icon/icons'
import { SidebarPanelContext } from './SidebarPanelContext'

// The phone's SidebarItem, over the same props as the web's: the platform `Pressable`, a button to
// the screen reader (a link with `href`), with its icon pinned to the anchored edge and its label
// beside it while the rail is open - or under it, stacked. Its selection is `aria-selected`, which a
// phone's screen reader reads (the web's `aria-pressed` has no phone form). The press tint is its
// pressed state; a phone has no hover. A press calls `onClick`, then `onSelect`, then opens `href` in
// the system unless `onClick` called `event.preventDefault()`: an app's navigation takes the press
// there, as with `Link`.

interface ItemLook {
  anchor: SidebarAnchor
  layout: SidebarLayout
  isSelected: boolean
  itemVariant: SidebarItemVariant
  size: SidebarItemSize
  color: PressableColor
  isDisabled: boolean
}

const isOwnProp = (prop: string) =>
  !['anchor', 'layout', 'isSelected', 'itemVariant', 'size', 'color', 'isDisabled'].includes(prop)

// Each side of the padding is set: on a phone a side wins over the shorthand, whatever the order.
const rootStyles = ({
  theme,
  anchor,
  layout,
  isSelected,
  itemVariant,
  size,
  color,
  isDisabled,
}: ItemLook & { theme: StyleTheme }) => {
  const s = theme.sizes[size]
  const { main } = theme.palette[color]
  const isStacked = layout === 'stacked'
  // A stacked item's fill is its pill's; plain shows selection in its text alone.
  const isFilled = isSelected && !isStacked && itemVariant !== 'plain'
  const hasFeedback = !isDisabled && !isStacked && itemVariant !== 'plain'
  // Outlined, a selected item's stroke is its color.
  let borderColor = 'transparent'
  if (itemVariant === 'outlined' && !isStacked) {
    borderColor = isSelected ? main : get(theme, 'border.light')
  }
  return {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: sidebarItemJustify({ anchor, layout }),
    paddingTop: theme.space[isStacked ? 0.5 : s.paddingTop],
    paddingBottom: theme.space[isStacked ? 0.5 : s.paddingBottom],
    paddingLeft: isStacked ? 0 : theme.space[s.paddingLeft],
    paddingRight: isStacked ? 0 : theme.space[s.paddingRight],
    borderWidth: theme.borderWidths.thin,
    borderColor,
    borderRadius: theme.radii.sq,
    backgroundColor: isFilled ? alpha(main, 0.16) : 'transparent',
    opacity: isDisabled ? 0.5 : 1,
    // The root names the state it reads, so the platform's Pressable reports it.
    ...at(
      state('pressed'),
      hasFeedback ? { backgroundColor: alpha(main, isSelected ? 0.24 : 0.125) } : {}
    ),
  }
}

const SidebarItemRoot = styled('button', {
  name: 'SidebarItem',
  label: 'SidebarItem',
  shouldForwardProp: isOwnProp,
})<ItemLook>(rootStyles)

// The row of the icon and the label: the label away from the anchored edge, or under the icon.
const SidebarItemRow = styled('div', { label: 'SidebarItemRow', shouldForwardProp: isOwnProp })<
  Pick<ItemLook, 'anchor' | 'layout'>
>(({ theme, anchor, layout }: Pick<ItemLook, 'anchor' | 'layout'> & { theme: StyleTheme }) =>
  layout === 'stacked'
    ? { flexDirection: 'column', alignItems: 'center', gap: theme.space[0.5], flexShrink: 0 }
    : {
        flexDirection: anchor === 'right' ? 'row-reverse' : 'row',
        alignItems: 'center',
        gap: theme.space[2],
        flexShrink: 0,
      }
)

const SidebarItemPill = styled('div', {
  name: 'SidebarItem',
  slot: 'pill',
  label: 'SidebarItemPill',
  shouldForwardProp: isOwnProp,
})<Pick<ItemLook, 'isSelected' | 'itemVariant' | 'color'>>(
  ({
    theme,
    isSelected,
    itemVariant,
    color,
  }: Pick<ItemLook, 'isSelected' | 'itemVariant' | 'color'> & { theme: StyleTheme }) => ({
    alignItems: 'center',
    justifyContent: 'center',
    width: '3.5rem',
    height: '2rem',
    borderRadius: 16,
    backgroundColor:
      isSelected && itemVariant !== 'plain'
        ? alpha(theme.palette[color].main, 0.24)
        : 'transparent',
  })
)

/** The color of the icon and the label: the palette's for a selection, the text's otherwise. */
const toneOf = (
  theme: Pick<Theme, 'palette' | 'text'>,
  { isSelected, color }: Pick<ItemLook, 'isSelected' | 'color'>
) => (isSelected ? theme.palette[color].main : theme.text.primary)

const SidebarItemLabel = styled('span', {
  label: 'SidebarItemLabel',
  shouldForwardProp: isOwnProp,
})<ItemLook>(({ theme, ...look }: ItemLook & { theme: StyleTheme }) => ({
  color: toneOf(theme, look),
  fontSize: theme.fontSizes[look.layout === 'stacked' ? 0 : theme.sizes[look.size].fontSize],
  fontWeight: look.layout === 'stacked' && look.isSelected ? '600' : '400',
}))

// The glyph's box, of the icon's size.
const SidebarItemIcon = styled('div', {
  label: 'SidebarItemIcon',
  systemProps: [layout],
})<LayoutProps>({ flexShrink: 0 })

/**
 * One entry of a `Sidebar`: an icon pinned to the anchored edge, plus content shown while the rail is
 * open - the `label` by default, or custom `children`. Under the rail's `hasPanel`, the selected
 * item's `children` are drawn in the panel.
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
  isSelected = false,
  disabled = false,
  href,
  style,
  className,
  slotProps,
  // A phone has one kind of pressable; a link opens in the system, whatever its target and rel.
  as: _as,
  target: _target,
  rel: _rel,
  type: _type,
  ...rest
}: Readonly<SidebarItemProps>) {
  const theme = useTheme()
  const { isOpen, anchor, variant: railVariant, layout, hasPanel } = useContext(SidebarContext)
  const panel = useContext(SidebarPanelContext)
  const key = useId()
  const look: ItemLook = {
    anchor,
    layout,
    isSelected,
    itemVariant: variant ?? railVariant,
    size,
    color,
    isDisabled: disabled,
  }
  const isStacked = layout === 'stacked'
  // With a panel, children belong to it, so the row falls back to the label.
  const ownsPanel = hasPanel && children != null
  const isPorting = ownsPanel && isSelected

  useEffect(() => {
    if (!isPorting || !panel) return
    panel.show(key, label, children)
    return () => panel.hide(key)
  }, [isPorting, panel, key, label, children])

  // The glyph is drawn in the tone of the label: a phone's view inherits no color.
  const tone = toneOf(theme, look)
  const glyph = (side: string) => (
    <SidebarItemIcon aria-hidden width={side} height={side}>
      {createElement(icons[icon], {
        width: '100%',
        height: '100%',
        color: tone,
        fill: iconData[icon].svg.fill === 'none' ? 'none' : tone,
      })}
    </SidebarItemIcon>
  )
  const own = ownsPanel ? null : children
  const content =
    own == null || typeof own === 'string' || typeof own === 'number' ? (
      <SidebarItemLabel {...look}>{own ?? label}</SidebarItemLabel>
    ) : (
      own
    )

  return (
    <SidebarItemRoot
      role={href === undefined ? 'button' : 'link'}
      aria-label={label}
      aria-selected={isSelected}
      {...(ownsPanel && { 'aria-expanded': isSelected })}
      disabled={disabled}
      {...look}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
      onClick={(event) => {
        onClick?.(event)
        onSelect?.()
        if (href !== undefined && !event.isDefaultPrevented()) void Linking.openURL(href)
      }}
    >
      <SidebarItemRow anchor={anchor} layout={layout}>
        {isStacked ? (
          <SidebarItemPill
            isSelected={isSelected}
            itemVariant={look.itemVariant}
            color={color}
            {...mergeOverrides(slotProps?.pill)}
          >
            {glyph('1.5rem')}
          </SidebarItemPill>
        ) : (
          glyph('1.25rem')
        )}
        {(isStacked || isOpen) && content}
      </SidebarItemRow>
    </SidebarItemRoot>
  )
}
