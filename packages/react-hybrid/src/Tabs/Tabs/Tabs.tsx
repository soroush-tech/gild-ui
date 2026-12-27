'use client'

import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from 'react'
import { space } from '@soroush.tech/styled-system'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import { fitTabs, getFocusableValue, overshoot, tabsIndicatorMove } from '@gild-ui/shared/dom/tabs'
import { resolveTabs, tabsContextValue, tabsRowLook } from '@gild-ui/shared/logic/Tabs'
import { shallowMemo } from '@gild-ui/shared/logic/shallowMemo'
import type { TabContextMenuRequest, TabRowProps, TabValue } from '@gild-ui/shared/props/Tabs'
import type { MenuItemData } from '@gild-ui/react-core/Menu/MenuItems/MenuItems.types'
import { ContextMenu } from '#src/Menu/ContextMenu'
import {
  tabsListShouldForwardProp,
  tabsShouldForwardProp,
  tabsSurfaceSystem,
} from '@gild-ui/shared/styles/Tabs'
import {
  BaseScrollView,
  BaseView,
  scrollTo,
  select,
  useLiveNumber,
  useRovingFocus,
  type LayoutEvent,
  type LayoutRectangle,
  type RovingKeys,
  type ScrollEvent,
} from '#src/base'
import { useTheme } from '#src/engine/styleEngine'
import { useDefaultProps } from '#src/hooks/useDefaultProps'
import { mergeOverrides } from '#src/style/overrides'
import { styled } from '#src/style/styled'
import { systemParsers } from '#src/style/systemProps'
import { TabScrollButton } from '../TabScrollButton/TabScrollButton'
import {
  TabIndexContext,
  TabLayoutContext,
  TabsContext,
  useTabList,
  type TabLayoutReport,
} from '../TabsContext'
import {
  tabsEndContentStyles,
  tabsIndicatorMotion,
  tabsIndicatorStyles,
  tabsListStyles,
  tabsRootStyles,
  tabsScrollerStyles,
  tabsStartContentStyles,
} from './Tabs.styles'
import { TabsOverflowMenu, type TabRowEntry } from './TabsOverflowMenu'
import type { TabsProps } from '@gild-ui/react-core/Tabs/Tabs/Tabs.types'

const TabsRoot = styled(BaseView, {
  name: 'Tabs',
  label: 'Tabs',
  shouldForwardProp: tabsShouldForwardProp,
  systemProps: systemParsers([space, tabsSurfaceSystem]),
})(tabsRootStyles)

const TabsList = styled(BaseView, {
  name: 'Tabs',
  slot: 'list',
  label: 'TabsList',
  shouldForwardProp: tabsListShouldForwardProp,
})(tabsListStyles)

const TabsScroller = styled(BaseScrollView, { label: 'TabsScroller' })(tabsScrollerStyles)

const TabsIndicator = styled(BaseView, {
  name: 'Tabs',
  slot: 'indicator',
  label: 'TabsIndicator',
  shouldForwardProp: (prop, isAttribute) =>
    prop !== 'move' && tabsShouldForwardProp(prop, isAttribute),
})(tabsIndicatorMotion, tabsIndicatorStyles)

// The indicator, as long as the list (`room`), moved over the selected tab's place: each number of
// the move a CSS variable on the web, from the place it first shows at, so its class stays the same as
// it moves.
function PlacedIndicator({
  place,
  room,
  isVertical,
  ...rest
}: Readonly<
  { place: LayoutRectangle; room: number; isVertical: boolean } & Omit<
    ComponentProps<typeof TabsIndicator>,
    'move'
  >
>) {
  const { shift, scale } = isVertical
    ? tabsIndicatorMove(place.y, place.height, room)
    : tabsIndicatorMove(place.x, place.width, room)
  const move = { shift: useLiveNumber(shift), scale: useLiveNumber(scale) }
  return <TabsIndicator {...rest} move={move} />
}

const StartContent = styled(BaseView, {
  name: 'Tabs',
  slot: 'startContent',
  label: 'TabsStart',
  shouldForwardProp: tabsShouldForwardProp,
})(tabsStartContentStyles)

const EndContent = styled(BaseView, {
  name: 'Tabs',
  slot: 'endContent',
  label: 'TabsEnd',
  shouldForwardProp: tabsShouldForwardProp,
})(tabsEndContentStyles)

/** A tab's menu, as the tab asked for it. */
type TabContextMenu = TabContextMenuRequest<readonly MenuItemData[]>

/** The tabs of a tablist and the keys that walk them: the enabled ones, by the arrows of a row. */
const TAB_ITEMS = '[data-tab]:not([aria-disabled="true"])'
const ROW_KEYS: RovingKeys = { next: ['ArrowRight'], previous: ['ArrowLeft'], isMirrored: true }
const COLUMN_KEYS: RovingKeys = {}

const NO_LAYOUTS: ReadonlyMap<TabValue, LayoutRectangle> = new Map()

/** Whether the row slides to a newly selected tab: the web's jumps to it, as `@gild-ui/react`'s does. */
const IS_SELECTION_ANIMATED = select({ web: false, native: true })
const NO_TABS: readonly TabValue[] = []

const isSameLayout = (before: LayoutRectangle | undefined, after: LayoutRectangle) =>
  before?.x === after.x &&
  before.y === after.y &&
  before.width === after.width &&
  before.height === after.height

/** The layouts with `value`'s told: the same map when it did not change, so nothing renders. */
const keepLayout = (
  before: ReadonlyMap<TabValue, LayoutRectangle>,
  value: TabValue,
  layout: LayoutRectangle
) => (isSameLayout(before.get(value), layout) ? before : new Map(before).set(value, layout))

/**
 * Where the indicator goes: the selected tab's label, at its place in the tab's box, laid out in the
 * list - the whole box until the label has told its place.
 */
const indicatorPlace = (box: LayoutRectangle, label: LayoutRectangle | undefined) =>
  label === undefined
    ? box
    : { x: box.x + label.x, y: box.y + label.y, width: label.width, height: label.height }

type TabEntryProps = Partial<Omit<TabRowEntry, 'disabled'>> & { disabled?: boolean }

/** A tab's value: its own, else its position among the children. */
const valueOf = (child: ReactNode, index: number): TabValue =>
  (isValidElement(child) ? (child.props as TabEntryProps).value : undefined) ?? index

// What the tabs are, read from the children: each tab's value (its position when it has none), whether
// it can be reached, and what its menu row shows. Positions count every child, as `TabIndexContext`
// does.
const readTabs = (children: ReactNode): TabRowEntry[] =>
  Children.toArray(children).flatMap((child, index) => {
    if (!isValidElement(child)) return []
    const { disabled, label, icon, closeLabel, contextMenuItems, color, size } = (
      child as ReactElement<TabEntryProps>
    ).props
    return [
      {
        value: valueOf(child, index),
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

/** Where a scrolling row stands: the size of its view and of its tabs, and how far it is scrolled. */
interface RowScroll {
  view: number
  content: number
  offset: number
}

/**
 * A row of tabs. By default a `tablist`: one tab in the web's tab order, the arrow keys of its
 * orientation moving between tabs (mirrored right to left), Home and End to the ends, Enter or Space
 * selecting (or moving focus selecting, with `shouldSelectOnFocus`). With `as="nav"`, the same look as
 * a navigation, its current tab marked `aria-current="page"`. Content of the row's own sits before and
 * after the tabs. Each tab tells the row where it was laid out, which places the indicator, scrolls a
 * scrolling row to the selected tab and fits the tabs before a menu of the rest (the web's; a phone's
 * row scrolls). Its props are `@gild-ui/react`'s.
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
  const isNavigation = as === 'nav'
  const isVertical = orientation === 'vertical'

  const choose = useCallback(
    (next: TabValue) => {
      if (!isControlled) setOwnValue(next)
      onChange?.(next)
    },
    [isControlled, onChange]
  )

  const tabs = readTabs(children)
  const focusableValue = getFocusableValue(tabs, selectedValue)
  // Down a column each tab keeps its own padding.
  const { selectedColor, rowPaddingTop, rowPaddingBottom } = tabsRowLook(theme, tabs, {
    selectedValue,
    own: { color: colorProp, size: sizeProp },
    color,
    size,
    tabDp: useDefaultProps('Tab'),
  })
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
    select: choose,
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

  // Where each tab was laid out in the list, kept for a tab the menu holds: it comes back when the
  // room grows. A new layout is a new value of the context, so every tab is read again.
  const [layouts, setLayouts] = useState(NO_LAYOUTS)
  const report = useCallback((value: TabValue, layout: LayoutRectangle) => {
    setLayouts((before) => keepLayout(before, value, layout))
  }, [])
  // Where each tab's label sits in its box: the indicator spans the label, not the buttons beside it.
  const [labels, setLabels] = useState(NO_LAYOUTS)
  const reportLabel = useCallback((value: TabValue, layout: LayoutRectangle) => {
    setLabels((before) => keepLayout(before, value, layout))
  }, [])
  const layoutReport = useMemo<TabLayoutReport>(
    () => ({ report, reportLabel, layouts }),
    [report, reportLabel, layouts]
  )
  const selectedLayout = selectedValue === null ? undefined : layouts.get(selectedValue)
  const selectedLabel = selectedValue === null ? undefined : labels.get(selectedValue)
  // Read again on demand (a font loaded, a label changed): a new value of the report renders the row
  // and every tab again, and the web reads where each now sits, the list's room too, which re-places
  // the indicator and fits the row again. A phone tells each change of a layout itself: the indicator
  // is placed again from the layouts it told last, and its row scrolls, with nothing to fit.
  const reread = useCallback(() => setLayouts((before) => new Map(before)), [])
  useImperativeHandle(action, () => ({ updateIndicator: reread, updateOverflow: reread }), [reread])

  // The room of the list, along the row: what the tabs that fit share before the menu.
  const [room, setRoom] = useState(0)
  const handleListLayout = ({ nativeEvent: { layout } }: LayoutEvent) =>
    setRoom(isVertical ? layout.height : layout.width)

  // A phone's row that does not fit scrolls, where the web's lists the rest in a menu.
  const isScrolling = select({
    web: overflowBehavior === 'scroll',
    native: overflowBehavior !== 'none',
  })
  const isFitting = overflowBehavior === 'menu'
  const sizes = new Map(
    [...layouts].map(([value, layout]) => [value, isVertical ? layout.height : layout.width])
  )
  const gap = variant === 'boxed' || variant === 'tonal' ? theme.space[0.5] : 0
  // The tabs that don't fit whole go to a menu at the list's end. The one in the page's tab order -
  // the selected tab, or the first enabled one - always stays in the row.
  const hidden = fitTabs(
    tabs.map((tab) => tab.value),
    focusableValue,
    sizes,
    isFitting ? room : 0,
    Number.parseFloat(String(gap))
  )
  const hiddenInRow = select({ web: hidden, native: NO_TABS })
  const hiddenTabs = tabs.filter((tab) => hidden.includes(tab.value))

  // A scrolling row: the size of its view and of its tabs, and its offset from the start edge.
  const scroller = useRef<unknown>(null)
  const [scroll, setScroll] = useState<RowScroll>({ view: 0, content: 0, offset: 0 })
  // The offset as the effect below reads it: the user's own scrolling does not scroll the row back.
  const offset = useRef(0)
  const scrollRowTo = useCallback(
    (to: number, animated: boolean) =>
      scrollTo(scroller.current, { [isVertical ? 'y' : 'x']: Math.max(to, 0), animated }),
    [isVertical]
  )

  // A scrolling row brings the selected tab fully into view whenever it changes or is laid out - by
  // scrolling the row alone: at once on the web, sliding on a phone.
  useEffect(() => {
    if (!isScrolling || !selectedLayout || scroll.view === 0) return
    const start = isVertical ? selectedLayout.y : selectedLayout.x
    const end = start + (isVertical ? selectedLayout.height : selectedLayout.width)
    const delta = overshoot(start, end, offset.current, offset.current + scroll.view)
    if (delta !== 0) scrollRowTo(offset.current + delta, IS_SELECTION_ANIMATED)
  }, [isScrolling, isVertical, selectedLayout, scroll.view, scrollRowTo])

  const canScrollStart = scroll.offset > 0
  // A pixel of slack: zoom and fractional sizes leave the end a hair short.
  const canScrollEnd = scroll.offset + scroll.view < scroll.content - 1
  const hasScrollButtons =
    overflowBehavior === 'scroll' &&
    (scrollButtons === 'always' || (scrollButtons === 'auto' && scroll.content > scroll.view))
  const ScrollButton = slots?.scrollButton ?? TabScrollButton
  const renderScrollButton = (step: -1 | 1) => {
    const canScroll = step === -1 ? canScrollStart : canScrollEnd
    return (
      <ScrollButton
        direction={step === -1 ? 'start' : 'end'}
        orientation={orientation}
        disabled={scrollButtons === 'always' && !canScroll}
        isHidden={scrollButtons === 'auto' && !canScroll}
        // A view's worth toward its start, or its end, smoothly.
        onClick={() => scrollRowTo(scroll.offset + step * scroll.view, true)}
        {...mergeOverrides(slotProps?.scrollButton)}
      />
    )
  }

  // The arrow keys of its orientation, Home and End move between the tabs: a tablist's, not a
  // navigation's.
  const roving = useRovingFocus(TAB_ITEMS, isVertical ? COLUMN_KEYS : ROW_KEYS)

  const look = { variant, color: selectedColor, orientation, fullWidth, hasDivider }
  const list = (
    <TabsList
      {...mergeOverrides(slotProps?.list)}
      {...look}
      isCentered={isCentered}
      isScrolling={isScrolling}
      isFitting={isFitting}
      {...(!isNavigation && { ...attributes, id, ...roving })}
      role={isNavigation ? undefined : 'tablist'}
      aria-orientation={isNavigation ? undefined : orientation}
      onLayout={handleListLayout}
    >
      {Children.toArray(children)
        .map((child, index) => ({ child, index }))
        .filter(({ child, index }) => !hiddenInRow.includes(valueOf(child, index)))
        .map(({ child, index }) => (
          // `Children.toArray` gives each child a key of its own.
          <TabIndexContext.Provider key={(child as { key: string }).key} value={index}>
            {child}
          </TabIndexContext.Provider>
        ))}
      {variant === 'underline' && selectedLayout && room > 0 && (
        <PlacedIndicator
          {...mergeOverrides(slotProps?.indicator)}
          color={selectedColor}
          orientation={orientation}
          place={indicatorPlace(selectedLayout, selectedLabel)}
          room={room}
          isVertical={isVertical}
          aria-hidden
        />
      )}
    </TabsList>
  )

  return (
    <TabsContext.Provider value={context}>
      <TabLayoutContext.Provider value={layoutReport}>
        <TabsRoot
          {...spaceProps}
          {...look}
          // A key that is `undefined` would replace the tonal ground.
          {...(bg !== undefined && { bg })}
          as={as}
          {...mergeOverrides(slotProps?.root, { style, className })}
          {...(isNavigation && { ...attributes, id })}
        >
          {startContent != null && (
            <StartContent {...mergeOverrides(slotProps?.startContent)} orientation={orientation}>
              {startContent}
            </StartContent>
          )}
          {hasScrollButtons && renderScrollButton(-1)}
          {isScrolling ? (
            <TabsScroller
              ref={scroller}
              horizontal={!isVertical}
              hidesScrollbar={!hasVisibleScrollbar}
              onLayout={({ nativeEvent: { layout } }: LayoutEvent) => {
                const view = isVertical ? layout.height : layout.width
                setScroll((before) => ({ ...before, view }))
              }}
              onContentSizeChange={(width: number, height: number) => {
                const content = isVertical ? height : width
                setScroll((before) => ({ ...before, content }))
              }}
              onScroll={({ nativeEvent: { contentOffset } }: ScrollEvent) => {
                const at = isVertical ? contentOffset.y : contentOffset.x
                offset.current = at
                setScroll((before) => ({ ...before, offset: at }))
              }}
            >
              {list}
            </TabsScroller>
          ) : (
            list
          )}
          {hasScrollButtons && renderScrollButton(1)}
          {select({
            web: hiddenTabs.length > 0 && (
              <TabsOverflowMenu
                hidden={hiddenTabs}
                onSelect={choose}
                onTabClose={onTabClose}
                shouldAnnounceClose={shouldAnnounceClose}
                overflowLabel={overflowLabel}
                color={selectedColor}
                orientation={orientation}
                slotProps={slotProps}
              />
            ),
            native: null,
          })}
          {endContent != null && (
            <EndContent {...mergeOverrides(slotProps?.endContent)} orientation={orientation}>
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
      </TabLayoutContext.Provider>
    </TabsContext.Provider>
  )
}
