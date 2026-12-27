'use client'

import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from 'react'
import type { SpaceProps } from '@soroush.tech/styled-system'
import { styled, useStyleValue } from '@gild-ui/react-core/style/styled'
import { type Theme } from '@gild-ui/shared/theme/themes'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import type { TabsProps } from '@gild-ui/react-core/Tabs/Tabs/Tabs.types'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import { dir, keep } from '@umber-style/rtl'
import { Icon } from '#src/Icon'
import { Tooltip } from '#src/Tooltip'
import { View } from '@gild-ui/react-core/View'
import { Menu } from '#src/Menu/Menu'
import { ContextMenu } from '#src/Menu/ContextMenu'
import type { MenuItemData } from '@gild-ui/react-core/Menu/MenuItems/MenuItems.types'
import { MenuItems } from '#src/Menu/MenuItems'
import { MenuItem } from '#src/MenuItem'
import { TabScrollButton } from '../TabScrollButton'
import { useTabsOverflow } from '../hooks/useTabsOverflow'
import { useTabsScroll } from '../hooks/useTabsScroll'
import {
  TabIndexContext,
  TabsContext,
  type TabContextMenuRequest,
  type TabRowProps,
  type TabValue,
} from '@gild-ui/react-core/Tabs/TabsContext'
import { useTabList } from '@gild-ui/react-core/Tabs/TabListContext'
import {
  getFocusableValue,
  moveTabFocus,
  placeTabsIndicator,
  watchTabsIndicator,
  type TabsIndicatorWatch,
  scrollSelectedTabIntoView,
  type TabEntry,
} from '@gild-ui/shared/dom/tabs'
import { resolveTabs, tabMenuRows, tabsContextValue, tabsRowLook } from '@gild-ui/shared/logic/Tabs'
import { shallowMemo } from '@gild-ui/shared/logic/shallowMemo'
import {
  tabsEndContentStyles,
  tabsIndicatorShouldForwardProp,
  tabsIndicatorStyles,
  tabsListShouldForwardProp,
  tabsListStyles,
  tabsOverflowButtonStyles,
  tabsOverflowCloseStyles,
  tabsRootStyles,
  tabsShouldForwardProp,
  tabsStartContentStyles,
  tabsSurfaceSystem,
  type TabsIndicatorProps,
  type TabsListProps,
  type TabsStyleProps,
} from '@gild-ui/shared/styles/Tabs'
import { space } from '@soroush.tech/styled-system'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'

export type {
  TabValue,
  TabsActions,
  TabsOrientation,
  TabsOverflowBehavior,
  TabsProps,
  TabsScrollButtons,
} from '@gild-ui/react-core/Tabs/Tabs/Tabs.types'

const tabsDirection = { dir, keep }
const shouldForwardProp = tabsShouldForwardProp

const TabsRoot = styled('div', {
  name: 'Tabs',
  label: 'Tabs',
  shouldForwardProp,
  systemProps: [space, tabsSurfaceSystem],
})<TabsStyleProps & SpaceProps & { bg?: keyof Theme['background'] }>(tabsRootStyles(tabsDirection))

const TabsList = styled('div', {
  name: 'Tabs',
  slot: 'list',
  label: 'TabsList',
  shouldForwardProp: tabsListShouldForwardProp,
})<TabsStyleProps & TabsListProps>(tabsListStyles(tabsDirection))

const TabsIndicator = styled('span', {
  name: 'Tabs',
  slot: 'indicator',
  label: 'TabsIndicator',
  shouldForwardProp: tabsIndicatorShouldForwardProp,
})<TabsStyleProps & TabsIndicatorProps>(tabsIndicatorStyles(tabsDirection))

const StartContent = styled('div', {
  name: 'Tabs',
  slot: 'startContent',
  label: 'TabsStart',
  shouldForwardProp,
})<TabsStyleProps>(tabsStartContentStyles(tabsDirection))

const EndContent = styled('div', {
  name: 'Tabs',
  slot: 'endContent',
  label: 'TabsEnd',
  shouldForwardProp,
})<TabsStyleProps>(tabsEndContentStyles(tabsDirection))

// The button that opens the menu of the tabs that don't fit.
const OverflowButton = styled('button', {
  name: 'Tabs',
  slot: 'overflowButton',
  label: 'TabsOverflowButton',
  shouldForwardProp,
})<TabsStyleProps>(tabsOverflowButtonStyles(tabsDirection))

// A closable tab's close button, beside its row in the menu.
const OverflowClose = styled('button', {
  name: 'Tabs',
  slot: 'overflowClose',
  label: 'TabsOverflowClose',
  shouldForwardProp,
})<Pick<TabsStyleProps, 'color'>>(tabsOverflowCloseStyles)

/** A tab's menu, as the tab asked for it. */
type TabContextMenu = TabContextMenuRequest<readonly MenuItemData[]>

/** What the row reads of a tab: its menu rows are `MenuItemData`. */
type TabRowEntry = TabEntry<ReactNode, readonly MenuItemData[]>

type TabEntryProps = Partial<Omit<TabRowEntry, 'disabled'>> & { disabled?: boolean }

// What the tabs are, read from the children: each tab's value (its position when it has
// none), whether it can be reached, and what its menu row shows. Positions count every child,
// as `TabIndexContext` does.
const readTabs = (children: ReactNode): TabRowEntry[] =>
  Children.toArray(children).flatMap((child, index) => {
    if (!isValidElement(child)) return []
    const { value, disabled, label, icon, closeLabel, contextMenuItems, color, size } = (
      child as ReactElement<TabEntryProps>
    ).props
    return [
      {
        value: value ?? index,
        disabled: disabled ?? false,
        label,
        icon,
        closeLabel,
        contextMenuItems,
        color,
        size,
      },
    ]
  })

/**
 * @description A row of tabs. By default a `tablist`: one tab in the page's tab order, the
 * arrow keys of its orientation moving between tabs, Enter or Space selecting (or moving
 * focus selecting, with `shouldSelectOnFocus`). With `as="nav"`, the same look as a
 * navigation, its current tab marked `aria-current="page"`. Content of the row's own sits
 * before and after the tabs.
 */
export function Tabs({
  children,
  value: valueProp,
  defaultValue,
  onChange,
  onTabClose,
  shouldAnnounceClose = false,
  as = 'div',
  orientation = 'horizontal',
  variant: variantProp,
  color: colorProp,
  textColor,
  size: sizeProp,
  fullWidth = false,
  isCentered = false,
  shouldSelectOnFocus = false,
  overflowBehavior = 'none',
  overflowLabel,
  scrollButtons = 'auto',
  shouldShowScrollButtonsOnMobile = false,
  hasVisibleScrollbar = false,
  hasDivider: hasDividerProp,
  bg,
  selectedBg: selectedBgProp,
  slots,
  startContent,
  endContent,
  action,
  id,
  className,
  style,
  slotProps,
  ...rest
}: Readonly<TabsProps>) {
  // `id`, `data-*` and `aria-*` go to the main element: the `tablist`, or the `nav` itself in a
  // navigation. The look - `style`, `className` and the space props - stays on the root.
  const [attributes, spaceProps] = splitAttributes(rest)
  const theme = useTheme()
  const { variant, color, size, hasDivider, selectedBg } = resolveTabs(
    theme,
    {
      variant: variantProp,
      color: colorProp,
      size: sizeProp,
      hasDivider: hasDividerProp,
      selectedBg: selectedBgProp,
    },
    useDefaultProps('Tabs')
  )

  // Rendered by a TabList, these tabs share its TabContext's ids - and so link to its panels.
  const tabList = useTabList()
  const isControlled = valueProp !== undefined
  const [ownValue, setOwnValue] = useState<TabValue | null>(defaultValue ?? null)
  const selectedValue = isControlled ? valueProp : ownValue
  const ownId = useId()
  const baseId = tabList?.baseId ?? ownId

  const listRef = useRef<HTMLDivElement>(null)
  const indicatorRef = useRef<HTMLSpanElement>(null)
  const isNavigation = as === 'nav'
  const isVertical = orientation === 'vertical'

  const select = useCallback(
    (next: TabValue) => {
      if (!isControlled) setOwnValue(next)
      onChange?.(next)
    },
    [isControlled, onChange]
  )

  const focusableValue = getFocusableValue(readTabs(children), selectedValue)
  // Down a column each tab keeps its own padding.
  const { selectedColor, rowPaddingTop, rowPaddingBottom } = tabsRowLook(
    theme,
    readTabs(children),
    {
      selectedValue,
      own: { color: colorProp, size: sizeProp },
      color,
      size,
      tabDp: useDefaultProps('Tab'),
    }
  )
  // What was set on the row itself, for its tabs - it beats the theme's defaults for every tab.
  const rowProps = useMemo<TabRowProps>(
    () => ({ color: colorProp, textColor, size: sizeProp, selectedBg: selectedBgProp }),
    [colorProp, textColor, sizeProp, selectedBgProp]
  )

  // A tab's menu, drawn here, after the list: a tablist owns tabs alone. It opens from the tab, which
  // has the focus then, so the menu gives it back as it closes.
  const [contextMenu, setContextMenu] = useState<TabContextMenu | null>(null)
  const closeContextMenu = useCallback(() => setContextMenu(null), [])

  // The context keeps its identity until one of its parts changes.
  const [contextOf] = useState(() => shallowMemo(tabsContextValue<readonly MenuItemData[]>))
  const context = contextOf({
    selectedValue,
    focusableValue,
    select,
    onTabClose,
    shouldAnnounceClose,
    openContextMenu: setContextMenu,
    baseId,
    isLinked: tabList !== null,
    isNavigation,
    isVertical,
    variant,
    color,
    textColor,
    size,
    fullWidth,
    hasDivider,
    selectedBg,
    selectedColor,
    rowPaddingTop,
    rowPaddingBottom,
    rowProps,
    shouldSelectOnFocus,
    shouldShowScrollButtonsOnMobile,
  })

  // The indicator sits under (or beside) the selected tab, measured after layout. Its move is two
  // live values: the indicator's class stays the same wherever it goes.
  const [shift, setShift] = useStyleValue(0)
  const [scale, setScale] = useStyleValue(0)
  const updateIndicator = useCallback(() => {
    const indicator = indicatorRef.current
    if (!indicator) return
    placeTabsIndicator(indicator, listRef.current as HTMLDivElement, isVertical, (to) => {
      setShift(to.shift)
      setScale(to.scale)
    })
  }, [isVertical, setShift, setScale])

  // A size that changes with no render - a web font arriving late, the container resizing - places it
  // again: the list and the selected tab are watched, the tab selected after each render.
  const indicatorWatch = useRef<TabsIndicatorWatch | null>(null)
  const placeIndicator = useRef(updateIndicator)
  useLayoutEffect(() => {
    placeIndicator.current = updateIndicator
    updateIndicator()
    indicatorWatch.current?.follow()
  })
  useLayoutEffect(() => {
    const watch = watchTabsIndicator(listRef.current as HTMLDivElement, () =>
      placeIndicator.current()
    )
    indicatorWatch.current = watch
    watch.follow()
    return () => {
      watch.stop()
      indicatorWatch.current = null
    }
  }, [])

  const isScrolling = overflowBehavior === 'scroll'
  const scroll = useTabsScroll(listRef, isScrolling, isVertical)
  // The tabs that don't fit whole go to a menu at the list's end. The one in the page's tab
  // order - the selected tab, or the first enabled one - always stays in the row.
  const isFitting = overflowBehavior === 'menu'
  const tabs = readTabs(children)
  const overflow = useTabsOverflow(
    listRef,
    isFitting,
    isVertical,
    tabs.map((tab) => tab.value),
    focusableValue
  )
  const hiddenTabs = tabs.filter((tab) => overflow.hidden.includes(tab.value))
  // Delete closes a closable tab's menu row, as it closes the tab in the row.
  const handleOverflowKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Delete') return
    const row = (event.target as HTMLElement).dataset.value
    const tab = hiddenTabs.find((hidden) => String(hidden.value) === row)
    if (tab?.closeLabel === undefined) return
    event.preventDefault()
    onTabClose?.(tab.value)
  }
  // A hidden tab's row of the menu chooses it. A tab with a menu of its own keeps it there, as the row's
  // submenu (Right, Enter or the pointer opens it): its first row chooses the tab, its actions follow -
  // with `shouldAnnounceClose`, a closable tab's Close row last, as in the tab's own menu.
  const renderOverflowRow = (tab: TabRowEntry) => {
    const choose = () => select(tab.value)
    const close = () => onTabClose?.(tab.value)
    const label = tab.label ?? tab.icon
    const menuItems = tabMenuRows(
      tab.contextMenuItems,
      shouldAnnounceClose && tab.closeLabel !== undefined
        ? { label: tab.closeLabel, onClick: close }
        : undefined
    )
    return (
      <MenuItem
        key={tab.value}
        value={tab.value}
        disabled={tab.disabled}
        onClick={choose}
        submenu={
          menuItems.length === 0 ? undefined : (
            <MenuItems items={[{ label, onClick: choose }, { type: 'divider' }, ...menuItems]} />
          )
        }
        secondaryAction={
          tab.closeLabel === undefined ? undefined : (
            // The pointer's, as a tab's is: a menu owns rows alone. Delete closes the row's tab, and with
            // `shouldAnnounceClose` so does the Close row of its submenu.
            <Tooltip title={tab.closeLabel} isInteractive={false}>
              <OverflowClose
                {...slotProps?.overflowClose}
                type="button"
                color={selectedColor}
                aria-hidden
                tabIndex={-1}
                onClick={close}
              >
                <Icon name="close" size="0.75rem" color="inherit" />
              </OverflowClose>
            </Tooltip>
          )
        }
      >
        {label}
      </MenuItem>
    )
  }
  const updateOverflow = isFitting ? overflow.update : scroll.update
  useImperativeHandle(action, () => ({ updateIndicator, updateOverflow }), [
    updateIndicator,
    updateOverflow,
  ])

  // A scrolling row brings the selected tab fully into view whenever the selection changes -
  // by scrolling the row alone: scrollIntoView would scroll the page to the row as well.
  useEffect(() => {
    if (isScrolling) scrollSelectedTabIntoView(listRef.current as HTMLDivElement, isVertical)
  }, [isScrolling, isVertical, selectedValue])

  const hasScrollButtons =
    isScrolling &&
    (scrollButtons === 'always' || (scrollButtons === 'auto' && scroll.isOverflowing))
  const ScrollButton = slots?.scrollButton ?? TabScrollButton
  const renderScrollButton = (direction: -1 | 1) => {
    const canScroll = direction === -1 ? scroll.canScrollStart : scroll.canScrollEnd
    return (
      <ScrollButton
        direction={direction === -1 ? 'start' : 'end'}
        orientation={orientation}
        disabled={scrollButtons === 'always' && !canScroll}
        isHidden={scrollButtons === 'auto' && !canScroll}
        onClick={() => scroll.scrollByView(direction)}
        {...slotProps?.scrollButton}
      />
    )
  }

  // The arrow keys of its orientation, Home and End move between the tabs: a tablist's, not a
  // navigation's.
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!isNavigation) moveTabFocus(event.currentTarget, event.nativeEvent, isVertical)
  }

  const styleProps = { variant, color: selectedColor, size, orientation, fullWidth, hasDivider }
  return (
    <TabsContext.Provider value={context}>
      <TabsRoot
        {...spaceProps}
        {...styleProps}
        bg={bg}
        as={as}
        {...mergeOverrides(slotProps?.root, { style, className })}
        {...(isNavigation && { ...attributes, id })}
      >
        {startContent != null && (
          <StartContent {...slotProps?.startContent} {...styleProps}>
            {startContent}
          </StartContent>
        )}
        {hasScrollButtons && renderScrollButton(-1)}
        <TabsList
          {...slotProps?.list}
          {...styleProps}
          ref={listRef}
          isCentered={isCentered}
          isScrolling={isScrolling}
          isFitting={isFitting}
          hasVisibleScrollbar={hasVisibleScrollbar}
          {...(!isNavigation && { ...attributes, id })}
          role={isNavigation ? undefined : 'tablist'}
          aria-orientation={isNavigation ? undefined : orientation}
          onKeyDown={handleKeyDown}
        >
          {Children.toArray(children).map((child, index) => {
            const value = isValidElement(child)
              ? ((child.props as TabEntryProps).value ?? index)
              : index
            if (overflow.hidden.includes(value)) return null
            return (
              <TabIndexContext.Provider
                key={isValidElement(child) ? child.key : index}
                value={index}
              >
                {child}
              </TabIndexContext.Provider>
            )
          })}
          {variant === 'underline' && (
            <TabsIndicator
              {...slotProps?.indicator}
              {...styleProps}
              shift={shift}
              scale={scale}
              ref={indicatorRef}
              aria-hidden
            />
          )}
        </TabsList>
        {hasScrollButtons && renderScrollButton(1)}
        {hiddenTabs.length > 0 && (
          <View display="contents" onKeyDown={handleOverflowKeyDown}>
            <Menu
              align="end"
              trigger={
                // The label is shown as a hint by a tooltip, not a native `title`; the tooltip hands
                // the menu's clone on to the button.
                <Tooltip title={overflowLabel} isInteractive={false}>
                  <OverflowButton
                    {...slotProps?.overflowButton}
                    type="button"
                    {...styleProps}
                    aria-label={overflowLabel}
                  >
                    <Icon name="expand_more" size="sm" color="inherit" />
                  </OverflowButton>
                </Tooltip>
              }
            >
              {hiddenTabs.map(renderOverflowRow)}
            </Menu>
          </View>
        )}
        {endContent != null && (
          <EndContent {...slotProps?.endContent} {...styleProps}>
            {endContent}
          </EndContent>
        )}
        {contextMenu && (
          <ContextMenu
            isOpen
            anchorPosition={contextMenu.point}
            items={contextMenu.items}
            aria-label={contextMenu.label}
            onClose={closeContextMenu}
          />
        )}
      </TabsRoot>
    </TabsContext.Provider>
  )
}
