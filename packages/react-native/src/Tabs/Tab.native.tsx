import type { PressableProps } from 'react-native'
import { useContext, useRef, type MouseEvent, type ReactNode } from 'react'
import { Linking } from 'react-native'
import { alpha, at, state } from '@umber-style/react-native'
import {
  tabGround,
  tabLabelColor,
  tabRadius,
  tabShouldForwardProp,
} from '@gild-ui/shared/styles/Tab'
import type { TabIconPosition } from '@gild-ui/shared/props/Tab'
import type { TabsVariant } from '@gild-ui/shared/props/Tabs'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { TabIndexContext, useTabsContext } from '@gild-ui/react-core/Tabs/TabsContext'
import type { TabProps } from '@gild-ui/react-core/Tabs/Tab/Tab.types'
import { tabMenuRows } from '@gild-ui/shared/logic/Tabs'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { TOUCH_TARGET, touchSlop } from '@gild-ui/shared/hybrid/touch'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { Icon } from '../Icon'
import { TabLayoutContext, type Layout, type TabLayoutEvent } from './TabLayoutContext'

// The phone's Tab, over the same props as the web's: a platform `Pressable`, a `tab` to the screen
// reader with `aria-selected` (in a navigation, a `button` - a `link` with `href` - marked selected
// the same way: a phone has no `aria-current`), in a box with the tab's own controls beside it. It
// tells its `Tabs` where it was laid out, for the indicator. A press selects it; a finger holding it
// tints it. A phone has no keys or middle button: Delete and a middle click do not close a closable
// tab, so its close button is always a named button a screen reader finds, on the selected tab. Its menu
// (`contextMenuItems`) opens by a long press of the tab, or a press of its button, a named button on the
// selected tab as the close button is; its row draws it over the screens.

type Styled<Props> = Props & { theme: StyleTheme }

interface Look {
  variant: TabsVariant
  color: keyof Theme['palette']
  textColor?: keyof Theme['text']
  sizeToken: keyof Theme['sizes']
  isSelected: boolean
  isDisabled: boolean
  iconPlacement?: TabIconPosition
  fullWidth: boolean
  isVertical: boolean
  hasDivider: boolean
  selectedBg?: keyof Theme['background']
  bg?: keyof Theme['background']
  borderRadius?: keyof Theme['radii']
  rowPaddingTop: Theme['sizes'][keyof Theme['sizes']]['paddingTop']
  rowPaddingBottom: Theme['sizes'][keyof Theme['sizes']]['paddingBottom']
}

// The tab's box: its ground, its corners and its border - transparent until selected boxed, the
// accent round a selected enclosed tab - so selecting one moves nothing.
const TabRoot = styled('div', {
  name: 'Tab',
  label: 'Tab',
  shouldForwardProp: tabShouldForwardProp,
})<Look & { onLayout?: (event: TabLayoutEvent) => void }>(({
  theme,
  variant,
  color,
  isSelected,
  fullWidth,
  hasDivider,
  selectedBg,
  bg,
  borderRadius,
}: Styled<Look>) => {
  const main = theme.palette[color].main
  let border = 'transparent'
  if (isSelected && variant === 'boxed') border = alpha(main, 0.35) as string
  if (isSelected && variant === 'enclosed' && hasDivider) border = main
  return {
    flexDirection: 'row' as const,
    alignItems: 'stretch' as const,
    flexGrow: fullWidth ? 1 : 0,
    flexShrink: fullWidth ? 1 : 0,
    flexBasis: fullWidth ? 0 : 'auto',
    minWidth: 0,
    backgroundColor: tabGround(theme, { variant, isSelected, main }, selectedBg, bg, alpha),
    borderRadius: tabRadius(theme, variant, borderRadius, 999),
    borderWidth: theme.borderWidths.thin,
    borderColor: border,
  }
})

// The tab itself: its icon and label, in the row's padding, tinted while a finger holds it.
const TabLabel = styled('button', {
  name: 'Tab',
  slot: 'label',
  label: 'TabLabel',
  shouldForwardProp: tabShouldForwardProp,
})<Look & { onLayout?: (event: TabLayoutEvent) => void }>(({
  theme,
  color,
  sizeToken,
  isDisabled,
  iconPlacement,
  isVertical,
  rowPaddingTop,
  rowPaddingBottom,
}: Styled<Look>) => {
  const sizes = theme.sizes[sizeToken]
  const isBeside = iconPlacement === 'start' || iconPlacement === 'end'
  return {
    ...at(state('pressed'), {}),
    flexGrow: 1,
    flexDirection: isBeside ? ('row' as const) : ('column' as const),
    alignItems: 'center' as const,
    justifyContent: (iconPlacement === 'bottom' ? 'flex-start' : 'flex-end') as 'flex-start',
    gap: theme.space[1],
    minWidth: 0,
    // Across a row, the row's: its labels share a line whatever each tab's size.
    paddingTop: theme.space[isVertical ? sizes.paddingTop : rowPaddingTop],
    paddingBottom: theme.space[isVertical ? sizes.paddingBottom : rowPaddingBottom],
    paddingStart: theme.space[sizes.paddingLeft],
    paddingEnd: theme.space[sizes.paddingRight],
    borderRadius: 999,
    ...(isDisabled
      ? {}
      : at(state('pressed'), { backgroundColor: alpha(theme.palette[color].main, 0.08) })),
  }
})

// A label that is text, in the label's color and size.
const TabText = styled('span', {
  label: 'TabText',
  shouldForwardProp: tabShouldForwardProp,
})<Look & { numberOfLines?: number }>((look: Styled<Look>) => ({
  color: tabLabelColor(look.theme, look),
  fontSize: look.theme.fontSizes[look.theme.sizes[look.sizeToken].fontSize],
  textAlign: 'center' as const,
}))

const IconSlot = styled('div', { name: 'Tab', slot: 'icon', label: 'TabIcon' })({
  flexShrink: 0,
})

// The close button, and the button that opens the tab's menu: on the selected tab, their room kept on
// the others. Each is a fingertip wide - a box round its icon that draws nothing until pressed, so the two
// side by side never take each other's presses - and its `hitSlop` makes it a fingertip tall.
const buttonLook = ({ theme, color, isSelected }: Styled<Pick<Look, 'color' | 'isSelected'>>) => ({
  ...at(state('pressed'), {}),
  alignSelf: 'center' as const,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  flexShrink: 0,
  width: TOUCH_TARGET,
  height: theme.icon.sm,
  marginEnd: theme.space[0.5],
  borderRadius: theme.radii.sm,
  opacity: isSelected ? 1 : 0,
  ...at(state('pressed'), { backgroundColor: alpha(theme.palette[color].main, 0.12) }),
})

/** What the two buttons beside a tab take: their look, and their area of press. */
type ButtonProps = Pick<Look, 'color' | 'isSelected'> & Pick<PressableProps, 'hitSlop'>

const TabClose = styled('button', {
  name: 'Tab',
  slot: 'close',
  label: 'TabClose',
  shouldForwardProp: tabShouldForwardProp,
})<ButtonProps>(buttonLook)

const TabMenuButton = styled('button', {
  name: 'Tab',
  slot: 'contextMenuButton',
  label: 'TabContextMenuButton',
  shouldForwardProp: tabShouldForwardProp,
})<ButtonProps>(buttonLook)

const isText = (node: ReactNode) => typeof node === 'string' || typeof node === 'number'

/**
 * @description One tab of a `Tabs`: a `tab` with `aria-selected`, which a press selects. It takes one
 * `icon`, which `iconPosition` places on a side of its label.
 */
export function Tab({
  value: valueProp,
  label,
  icon,
  iconPosition = 'top',
  isWrapped: isWrappedProp,
  bg: bgProp,
  borderRadius: borderRadiusProp,
  color: colorProp,
  textColor: textColorProp,
  size: sizeProp,
  selectedBg: selectedBgProp,
  disabled = false,
  href,
  as,
  onClick,
  closeLabel,
  contextMenuItems,
  contextMenuLabel,
  className,
  style,
  slotProps,
  // A phone has no pointer to hover a tab with.
  title: _title,
  ...attributes
}: Readonly<TabProps>) {
  const dp = useDefaultProps('Tab')
  const tabs = useTabsContext()
  const theme = useTheme()
  // As tall as a fingertip: the press is felt above and below the icon's height.
  const buttonSlop = touchSlop(TOUCH_TARGET, lengthInPoints(theme.icon.sm))
  const report = useContext(TabLayoutContext)
  // Where the box was laid out in the list and the tab in the box, told together as either changes.
  const box = useRef<Layout | null>(null)
  const tabBox = useRef<Layout | null>(null)
  const tell = () => {
    if (box.current)
      report(value, { ...box.current, ...(tabBox.current && { label: tabBox.current }) })
  }
  const index = useContext(TabIndexContext)
  const value = valueProp ?? index
  const isSelected = tabs.selectedValue === value
  const { isNavigation, select, rowProps } = tabs
  const color = colorProp ?? rowProps.color ?? dp.color ?? tabs.color
  const textColor = textColorProp ?? rowProps.textColor ?? dp.textColor ?? tabs.textColor
  const size = sizeProp ?? rowProps.size ?? dp.size ?? tabs.size
  const selectedBg = selectedBgProp ?? rowProps.selectedBg ?? dp.selectedBg ?? tabs.selectedBg
  const isWrapped = isWrappedProp ?? dp.isWrapped ?? false
  const iconPlacement = icon == null ? undefined : iconPosition
  const isIconFirst = iconPlacement === 'top' || iconPlacement === 'start'

  const look: Omit<Look, 'theme'> = {
    variant: tabs.variant,
    color,
    textColor,
    sizeToken: size,
    isSelected,
    isDisabled: disabled,
    iconPlacement,
    fullWidth: tabs.fullWidth,
    isVertical: tabs.isVertical,
    hasDivider: tabs.hasDivider,
    selectedBg,
    bg: bgProp ?? dp.bg,
    borderRadius: borderRadiusProp ?? dp.borderRadius,
    rowPaddingTop: tabs.rowPaddingTop,
    rowPaddingBottom: tabs.rowPaddingBottom,
  }

  const handlePress = (event: MouseEvent<HTMLElement>) => {
    if (disabled) return
    onClick?.(event)
    select(value)
    if (href !== undefined) void Linking.openURL(href)
  }
  const handleFocus = () => {
    if (tabs.shouldSelectOnFocus && !disabled && !isSelected) select(value)
  }
  // The tab's menu opens where the finger is: a long press of the tab, or a press of its button. With
  // `shouldAnnounceClose` a closable tab's menu ends with a row that closes it.
  const close = () => tabs.onTabClose?.(value)
  const menuItems = tabMenuRows(
    contextMenuItems,
    tabs.shouldAnnounceClose && closeLabel !== undefined
      ? { label: closeLabel, onClick: close }
      : undefined
  )
  const hasMenu = menuItems.length > 0
  // The button beside the tab opens its own rows; its close button is beside it.
  const hasMenuButton = (contextMenuItems?.length ?? 0) > 0
  // A press and a long press both tell where the finger is, in the window.
  const openMenu = ({ nativeEvent }: { nativeEvent: { pageX: number; pageY: number } }) =>
    tabs.openContextMenu({
      items: menuItems,
      label: contextMenuLabel,
      point: { top: nativeEvent.pageY, left: nativeEvent.pageX },
    })

  const iconSlot =
    icon == null ? null : (
      <IconSlot {...mergeOverrides(slotProps?.icon)} aria-hidden>
        {icon}
      </IconSlot>
    )
  const isLinked = isNavigation && href !== undefined
  // In a navigation a tab is a link with `href`, else a button; in a tab list, a tab.
  let role = 'tab'
  if (isNavigation) role = isLinked ? 'link' : 'button'
  return (
    <TabRoot
      {...look}
      {...mergeOverrides(slotProps?.root, { style, className })}
      onLayout={(event: TabLayoutEvent) => {
        box.current = event.nativeEvent.layout
        tell()
      }}
    >
      <TabLabel
        {...mergeOverrides(slotProps?.label)}
        {...attributes}
        {...look}
        as={as}
        id={tabs.getTabId(value)}
        role={role}
        aria-selected={isSelected}
        aria-disabled={disabled || undefined}
        disabled={disabled}
        onClick={handlePress}
        onFocus={handleFocus}
        onLayout={(event: TabLayoutEvent) => {
          tabBox.current = event.nativeEvent.layout
          tell()
        }}
        {...(hasMenu ? { onLongPress: openMenu } : {})}
      >
        {isIconFirst && iconSlot}
        {isText(label) ? (
          <TabText {...look} numberOfLines={isWrapped ? 2 : 1}>
            {label}
          </TabText>
        ) : (
          label
        )}
        {!isIconFirst && iconSlot}
      </TabLabel>
      {hasMenuButton && (
        <TabMenuButton
          {...mergeOverrides(slotProps?.contextMenuButton)}
          color={color}
          isSelected={isSelected}
          role="button"
          aria-label={contextMenuLabel}
          // Unseen on the other tabs: neither pressed nor read there.
          aria-hidden={isSelected ? undefined : true}
          disabled={!isSelected}
          hitSlop={buttonSlop}
          onClick={openMenu}
        >
          <Icon name="more_vert" size="sm" color={textColor ?? 'primary'} />
        </TabMenuButton>
      )}
      {closeLabel !== undefined && (
        <TabClose
          {...mergeOverrides(slotProps?.close)}
          color={color}
          isSelected={isSelected}
          role="button"
          aria-label={closeLabel}
          // Unseen on the other tabs: neither pressed nor read there.
          aria-hidden={isSelected ? undefined : true}
          disabled={!isSelected}
          hitSlop={buttonSlop}
          onClick={close}
        >
          <Icon name="close" size="sm" color={textColor ?? 'primary'} />
        </TabClose>
      )}
    </TabRoot>
  )
}
