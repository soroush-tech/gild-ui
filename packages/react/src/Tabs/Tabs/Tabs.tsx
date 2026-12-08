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
import { styled } from '../../style/styled'
import { type Theme } from '@gild-ui/shared/theme/themes'
import { useDefaultProps } from '../../theme/hooks/useDefaultProps'
import { useTheme } from '../../styleEngine'
import type { TabsProps } from './Tabs.types'
import { mergeOverrides } from '#overrides'
import { themeDefault } from '@gild-ui/core/theme'
import { dir, keep } from '@umber-style/rtl'
import { Icon } from '../../Icon'
import { Tooltip } from '../../Tooltip'
import { View } from '../../View'
import { Menu } from '../../Menu/Menu'
import { MenuItem } from '../../MenuItem'
import { TabScrollButton } from '../TabScrollButton'
import { useTabsOverflow } from '../hooks/useTabsOverflow'
import { useTabsScroll } from '../hooks/useTabsScroll'
import {
  TabIndexContext,
  TabsContext,
  type TabRowProps,
  type TabValue,
  type TabsContextValue,
} from '../TabsContext'
import { useTabList } from '../TabListContext'
import {
  getFocusableValue,
  getLargestSpace,
  getPanelId,
  getTabId,
  moveTabFocus,
  placeTabsIndicator,
  scrollSelectedTabIntoView,
  type TabEntry,
} from '@gild-ui/shared/dom/tabs'
import {
  tabsEndContentStyles,
  tabsIndicatorStyles,
  tabsListShouldForwardProp,
  tabsListStyles,
  tabsOverflowButtonStyles,
  tabsOverflowCloseStyles,
  tabsRootStyles,
  tabsShouldForwardProp,
  tabsStartContentStyles,
  tabsSurfaceSystem,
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
} from './Tabs.types'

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
  shouldForwardProp,
})<TabsStyleProps>(tabsIndicatorStyles)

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

type TabEntryProps = Partial<Omit<TabEntry<ReactNode>, 'disabled'>> & { disabled?: boolean }

// What the tabs are, read from the children: each tab's value (its position when it has
// none), whether it can be reached, and what its menu row shows. Positions count every child,
// as `TabIndexContext` does.
const readTabs = (children: ReactNode): TabEntry<ReactNode>[] =>
  Children.toArray(children).flatMap((child, index) => {
    if (!isValidElement(child)) return []
    const { value, disabled, label, icon, closeLabel, color, size } = (
      child as ReactElement<TabEntryProps>
    ).props
    return [
      { value: value ?? index, disabled: disabled ?? false, label, icon, closeLabel, color, size },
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
  const dp = useDefaultProps('Tabs')
  const variant = variantProp ?? dp.variant ?? 'underline'
  const color = colorProp ?? dp.color ?? themeDefault(theme, 'color', 'primary')
  const size = sizeProp ?? dp.size ?? themeDefault(theme, 'size', 'md')
  const hasDivider = hasDividerProp ?? dp.hasDivider ?? (variant !== 'boxed' && variant !== 'tonal')
  // A boxed tab, and an enclosed one with no divider to outline it, stands out by its ground.
  const isFilled = variant === 'boxed' || (variant === 'enclosed' && !hasDivider)
  const selectedBg = selectedBgProp ?? dp.selectedBg ?? (isFilled ? 'paper' : undefined)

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
  // The row's line - the indicator, the enclosed divider and every piece that draws it - is in
  // the selected tab's color, so it stays one line when that tab has a color of its own.
  const tabDp = useDefaultProps('Tab')
  const selectedTab = readTabs(children).find((tab) => tab.value === selectedValue)
  const selectedColor = selectedTab?.color ?? colorProp ?? tabDp.color ?? color
  // A row's tabs share its tallest top and bottom padding - a tab's own size sets its type and
  // its sides - so a smaller tab, stretched to the row's height, keeps its label on the others'
  // line. Down a column each tab keeps its own.
  const tabSizes = readTabs(children).map(
    (tab) => theme.sizes[tab.size ?? sizeProp ?? tabDp.size ?? size]
  )
  const rowPaddingTop =
    getLargestSpace(tabSizes.map((tabSize) => tabSize.paddingTop)) ?? theme.sizes[size].paddingTop
  const rowPaddingBottom =
    getLargestSpace(tabSizes.map((tabSize) => tabSize.paddingBottom)) ??
    theme.sizes[size].paddingBottom
  // What was set on the row itself, for its tabs - it beats the theme's defaults for every tab.
  const rowProps = useMemo<TabRowProps>(
    () => ({ color: colorProp, textColor, size: sizeProp, selectedBg: selectedBgProp }),
    [colorProp, textColor, sizeProp, selectedBgProp]
  )

  const context = useMemo<TabsContextValue>(
    () => ({
      selectedValue,
      focusableValue,
      select,
      onTabClose,
      shouldAnnounceClose,
      getTabId: (value) => getTabId(baseId, value),
      // Only a TabList's TabContext holds TabPanels: without one, there is no panel to point at.
      getPanelId: (value) => (tabList ? getPanelId(baseId, value) : undefined),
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
    }),
    [
      selectedValue,
      focusableValue,
      select,
      onTabClose,
      shouldAnnounceClose,
      baseId,
      tabList,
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
    ]
  )

  // The indicator sits under (or beside) the selected tab, measured after layout.
  const updateIndicator = useCallback(() => {
    const indicator = indicatorRef.current
    if (indicator) placeTabsIndicator(indicator, listRef.current as HTMLDivElement, isVertical)
  }, [isVertical])

  useLayoutEffect(updateIndicator)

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
              onSelect={select}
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
              {hiddenTabs.map((tab) => (
                <MenuItem
                  key={tab.value}
                  value={tab.value}
                  disabled={tab.disabled}
                  shouldAnnounceSecondaryAction={shouldAnnounceClose}
                  secondaryAction={
                    tab.closeLabel === undefined ? undefined : (
                      // The pointer's, as a tab's is: a menu owns rows alone, and Delete closes it.
                      <Tooltip title={tab.closeLabel} isInteractive={false}>
                        <OverflowClose
                          {...slotProps?.overflowClose}
                          type="button"
                          color={selectedColor}
                          aria-hidden={shouldAnnounceClose ? undefined : true}
                          aria-label={shouldAnnounceClose ? tab.closeLabel : undefined}
                          tabIndex={-1}
                          onClick={() => onTabClose?.(tab.value)}
                        >
                          <Icon name="close" size="0.75rem" color="inherit" />
                        </OverflowClose>
                      </Tooltip>
                    )
                  }
                >
                  {tab.label ?? tab.icon}
                </MenuItem>
              ))}
            </Menu>
          </View>
        )}
        {endContent != null && (
          <EndContent {...slotProps?.endContent} {...styleProps}>
            {endContent}
          </EndContent>
        )}
      </TabsRoot>
    </TabsContext.Provider>
  )
}
