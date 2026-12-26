import { transition } from '@umber-style/motion'
import { keep } from '@umber-style/rtl'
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
  type ReactElement,
  type ReactNode,
} from 'react'
import { ScrollView } from 'react-native'
import { get, space, type SpaceProps } from '@soroush.tech/styled-system'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  getFocusableValue,
  overshoot,
  tabsIndicatorMove,
  type TabEntry,
  type TabsIndicatorMove,
} from '@gild-ui/shared/dom/tabs'
import { resolveTabs, tabsContextValue, tabsRowLook } from '@gild-ui/shared/logic/Tabs'
import { shallowMemo } from '@gild-ui/shared/logic/shallowMemo'
import {
  getDividerColor,
  tabsShouldForwardProp,
  tabsSurfaceSystem,
} from '@gild-ui/shared/styles/Tabs'
import type {
  TabContextMenuRequest,
  TabRowProps,
  TabValue,
  TabsVariant,
} from '@gild-ui/shared/props/Tabs'
import type { MenuItemData } from '@gild-ui/react-core/Menu/MenuItems/MenuItems.types'
import { ContextMenu } from '../Menu/ContextMenu.native'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { TabIndexContext, TabsContext } from '@gild-ui/react-core/Tabs/TabsContext'
import { useTabList } from '@gild-ui/react-core/Tabs/TabListContext'
import type { TabsProps } from '@gild-ui/react-core/Tabs/Tabs/Tabs.types'
import { TabScrollButton } from './TabScrollButton.native'
import { TabLayoutContext, type TabLayout, type TabLayoutEvent } from './TabLayoutContext'

// The phone's Tabs, over the same props as the web's: a row (or a column) of tabs, each a platform
// `Pressable` that is a `tab` to the screen reader in a `tablist`. Each tab tells the row where it was
// laid out, which places the indicator - a view as long as the list, moved and stretched over the
// selected tab by a transform (eased by the engine's motion when `configure({ animated })` gives it
// one) - and scrolls a scrolling row to bring the selected tab into view. The platform lays a row out
// from the right in a right-to-left page, and reports where each tab sits from the left: the
// indicator's box is the same from either side and the platform never mirrors a transform, so the move
// is kept as it is (`keep()`, which the `rtl()` plugin leaves alone) and follows the direction with
// nothing of its own. A phone has no keys to walk the tabs with: the arrow keys, Home
// and End have no form. A row that does not fit swipes: `overflowBehavior="menu"` scrolls as `"scroll"`
// does, and its menu, `overflowLabel` and `slotProps.overflowButton` and `overflowClose` are not used.

type Styled<Props> = Props & { theme: StyleTheme }

interface RowLook {
  variant: TabsVariant
  color: keyof Theme['palette']
  orientation: 'horizontal' | 'vertical'
  fullWidth: boolean
  hasDivider: boolean
}

// The root: a row (or column) of the start content, the tabs and the end content, the divider along
// its foot (a column's end side), and the tonal container.
const TabsRoot = styled('div', {
  name: 'Tabs',
  label: 'Tabs',
  shouldForwardProp: tabsShouldForwardProp,
  systemProps: [space, tabsSurfaceSystem],
})<RowLook & SpaceProps & { bg?: keyof Theme['background'] }>(({
  theme,
  variant,
  color,
  orientation,
  hasDivider,
}: Styled<RowLook>) => {
  const isVertical = orientation === 'vertical'
  return {
    flexDirection: isVertical ? ('column' as const) : ('row' as const),
    alignItems: 'stretch' as const,
    minWidth: 0,
    ...(variant === 'tonal' && {
      padding: theme.space[0.5],
      borderRadius: 999,
      backgroundColor: get(theme, 'background.secondary'),
    }),
    ...(hasDivider &&
      (isVertical
        ? {
            borderEndWidth: theme.borderWidths.thin,
            borderEndColor: getDividerColor(theme, variant, color),
          }
        : {
            borderBottomWidth: theme.borderWidths.thin,
            borderBottomColor: getDividerColor(theme, variant, color),
          })),
  }
})

// The box that scrolls the list: as long as the room the row leaves it.
const TabsScroller = styled(ScrollView, { label: 'TabsScroller' })({
  flexGrow: 1,
  flexShrink: 1,
})

const TabsList = styled('div', {
  name: 'Tabs',
  slot: 'list',
  label: 'TabsList',
  shouldForwardProp: (prop: string) =>
    tabsShouldForwardProp(prop) && prop !== 'isScrolling' && prop !== 'isCentered',
})<
  RowLook & {
    isCentered: boolean
    isScrolling: boolean
    onLayout?: (event: TabLayoutEvent) => void
  }
>(
  ({
    theme,
    variant,
    orientation,
    isCentered,
    isScrolling,
  }: Styled<RowLook & { isCentered: boolean; isScrolling: boolean }>) => ({
    position: 'relative' as const,
    flexDirection: orientation === 'vertical' ? ('column' as const) : ('row' as const),
    justifyContent: isCentered ? ('center' as const) : ('flex-start' as const),
    gap: variant === 'boxed' || variant === 'tonal' ? theme.space[0.5] : 0,
    // In a scroll view, the list is as long as its tabs, and at least as long as the view.
    ...(isScrolling ? { flexGrow: 1 } : { flexGrow: 1, flexShrink: 1, minWidth: 0 }),
  })
)

// The underline under the selected tab (beside it, down a column): a view as long as the list, moved
// and stretched over the tab by a transform alone, which lays nothing out again on a frame. Its
// transition is in the object style, so the binding draws an animated view from the first render.
const TabsIndicator = styled('div', {
  name: 'Tabs',
  slot: 'indicator',
  label: 'TabsIndicator',
  shouldForwardProp: (prop: string) => tabsShouldForwardProp(prop) && prop !== 'move',
})<RowLook & { move: TabsIndicatorMove }>(
  {
    position: 'absolute',
    ...transition({ property: 'transform', duration: 150, easing: 'ease' }),
  },
  ({
    theme,
    color,
    orientation,
    move: { shift, scale },
  }: Styled<RowLook & { move: TabsIndicatorMove }>) => {
    const thickness = theme.borderWidths.base
    const base = { backgroundColor: theme.palette[color].main }
    return orientation === 'vertical'
      ? {
          ...base,
          top: 0,
          bottom: 0,
          end: 0,
          width: thickness,
          transform: keep([{ translateY: shift }, { scaleY: scale }] as never),
        }
      : {
          ...base,
          left: 0,
          right: 0,
          bottom: 0,
          height: thickness,
          transform: keep([{ translateX: shift }, { scaleX: scale }] as never),
        }
  }
)

// The row's own content keeps a space between itself and the tabs, along the row or down a column.
const contentStyles =
  (side: 'start' | 'end') =>
  ({ theme, orientation }: Styled<Pick<RowLook, 'orientation'>>) => {
    const isVertical = orientation === 'vertical'
    const before = isVertical ? 'paddingBottom' : 'paddingEnd'
    const after = isVertical ? 'paddingTop' : 'paddingStart'
    return {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      flexShrink: 0,
      [side === 'start' ? before : after]: theme.space[2],
    }
  }

const StartContent = styled('div', {
  name: 'Tabs',
  slot: 'startContent',
  label: 'TabsStart',
  shouldForwardProp: tabsShouldForwardProp,
})(contentStyles('start'))

const EndContent = styled('div', {
  name: 'Tabs',
  slot: 'endContent',
  label: 'TabsEnd',
  shouldForwardProp: tabsShouldForwardProp,
})(contentStyles('end'))

type TabEntryProps = Partial<Omit<TabEntry<ReactNode>, 'disabled'>> & { disabled?: boolean }

// What the tabs are, read from the children: each tab's value (its position when it has none),
// whether it can be reached, its color and its size. Positions count every child, as
// `TabIndexContext` does.
const readTabs = (children: ReactNode): TabEntry<ReactNode>[] =>
  Children.toArray(children).flatMap((child, index) => {
    if (!isValidElement(child)) return []
    const { value, disabled, color, size } = (child as ReactElement<TabEntryProps>).props
    return [{ value: value ?? index, disabled: disabled ?? false, color, size }]
  })

interface ScrollState {
  /** The size of the view, along the row. */
  view: number
  /** The size of the tabs, along the row. */
  content: number
  /** How far the row is scrolled from its start. */
  offset: number
}

interface ScrollEvent {
  nativeEvent: { contentOffset: { x: number; y: number } }
}

/** What a phone's scroll view gives a ref: the means to scroll it. */
interface Scrollable {
  scrollTo: (to: { x?: number; y?: number; animated?: boolean }) => void
}

/**
 * @description A row of tabs: a `tablist` of `tab`s, the selected one marked `aria-selected`, with
 * the indicator under it. A row that does not fit scrolls when `overflowBehavior` says so.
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
  // The menu of the tabs that do not fit has no phone form: a row that does not fit swipes.
  overflowLabel: _overflowLabel,
  ...rest
}: Readonly<TabsProps>) {
  // `id`, `data-*` and `aria-*` go to the main element: the `tablist`, or the root in a navigation.
  // The look - `style`, `className` and the space props - stays on the root.
  const [attributes, spaceProps] = splitAttributes(rest)
  const isNavigation = as === 'nav'
  const isVertical = orientation === 'vertical'
  // Rendered by a TabList, these tabs share its TabContext's ids - and so link to its panels.
  const tabList = useTabList()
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

  const isControlled = valueProp !== undefined
  const [ownValue, setOwnValue] = useState<TabValue | null>(defaultValue ?? null)
  const selectedValue = isControlled ? valueProp : ownValue
  const ownId = useId()
  const baseId = tabList?.baseId ?? ownId

  const select = useCallback(
    (next: TabValue) => {
      if (!isControlled) setOwnValue(next)
      onChange?.(next)
    },
    [isControlled, onChange]
  )

  const rowProps = useMemo<TabRowProps>(
    () => ({ color: colorProp, textColor, size: sizeProp, selectedBg: selectedBgProp }),
    [colorProp, textColor, sizeProp, selectedBgProp]
  )
  const tabs = readTabs(children)
  const focusableValue = getFocusableValue(tabs, selectedValue)
  const { selectedColor, rowPaddingTop, rowPaddingBottom } = tabsRowLook(theme, tabs, {
    selectedValue,
    own: { color: colorProp, size: sizeProp },
    color,
    size,
    tabDp: useDefaultProps('Tab'),
  })

  // A tab's menu, opened by a long press of the tab or its button, drawn over the screens.
  const [contextMenu, setContextMenu] = useState<TabContextMenuRequest<
    readonly MenuItemData[]
  > | null>(null)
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

  // Where each tab was laid out in the list: the indicator and the scrolling read the selected one's.
  const [layouts, setLayouts] = useState<ReadonlyMap<TabValue, TabLayout>>(new Map())
  const report = useCallback((value: TabValue, layout: TabLayout) => {
    setLayouts((before) => new Map(before).set(value, layout))
  }, [])
  const selectedLayout = selectedValue === null ? undefined : layouts.get(selectedValue)
  // The indicator spans the selected tab itself, not the buttons beside it in its box; the whole box
  // until the tab is laid out.
  const line = selectedLayout?.label
    ? {
        x: selectedLayout.x + selectedLayout.label.x,
        y: selectedLayout.y + selectedLayout.label.y,
        width: selectedLayout.label.width,
        height: selectedLayout.label.height,
      }
    : selectedLayout
  // How long the list is laid out, along the row: the indicator's box, which its move stretches.
  const [room, setRoom] = useState(0)

  // The layouts are the platform's, reported as they change: there is nothing to measure on demand.
  useImperativeHandle(action, () => ({ updateIndicator: () => {}, updateOverflow: () => {} }), [])

  const isScrolling = overflowBehavior !== 'none'
  const scroller = useRef<Scrollable | null>(null)
  const [scroll, setScroll] = useState<ScrollState>({ view: 0, content: 0, offset: 0 })
  // The offset as the effect below reads it: the user's own scrolling does not scroll the row back.
  const offset = useRef(0)
  const canScrollStart = scroll.offset > 0
  const canScrollEnd = scroll.offset + scroll.view < scroll.content - 1
  const scrollTo = useCallback(
    (to: number) => scroller.current?.scrollTo({ [isVertical ? 'y' : 'x']: to, animated: true }),
    [isVertical]
  )

  // A scrolling row brings the selected tab fully into view whenever it changes or is laid out.
  useEffect(() => {
    if (!isScrolling || !selectedLayout || scroll.view === 0) return
    const start = isVertical ? selectedLayout.y : selectedLayout.x
    const end = start + (isVertical ? selectedLayout.height : selectedLayout.width)
    const delta = overshoot(start, end, offset.current, offset.current + scroll.view)
    if (delta !== 0) scrollTo(offset.current + delta)
  }, [isScrolling, isVertical, selectedLayout, scroll.view, scrollTo])

  // The scroll buttons show on a phone only when asked to: swiping does the job.
  const hasScrollButtons =
    overflowBehavior === 'scroll' &&
    shouldShowScrollButtonsOnMobile &&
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
        onClick={() => scrollTo(Math.max(scroll.offset + step * scroll.view, 0))}
        {...mergeOverrides(slotProps?.scrollButton)}
      />
    )
  }

  const look = { variant, color: selectedColor, orientation, fullWidth, hasDivider }
  const list = (
    <TabsList
      {...mergeOverrides(slotProps?.list)}
      {...look}
      isCentered={isCentered}
      isScrolling={isScrolling}
      {...(!isNavigation && { ...attributes, id })}
      role={isNavigation ? undefined : 'tablist'}
      aria-orientation={isNavigation ? undefined : orientation}
      onLayout={({ nativeEvent: { layout } }: TabLayoutEvent) =>
        setRoom(isVertical ? layout.height : layout.width)
      }
    >
      {Children.toArray(children).map((child, index) => (
        <TabIndexContext.Provider key={isValidElement(child) ? child.key : index} value={index}>
          {child}
        </TabIndexContext.Provider>
      ))}
      {variant === 'underline' && line && room > 0 && (
        <TabsIndicator
          {...mergeOverrides(slotProps?.indicator)}
          {...look}
          move={
            isVertical
              ? tabsIndicatorMove(line.y, line.height, room)
              : tabsIndicatorMove(line.x, line.width, room)
          }
          aria-hidden
        />
      )}
    </TabsList>
  )

  return (
    <TabsContext.Provider value={context}>
      <TabLayoutContext.Provider value={report}>
        <TabsRoot
          {...spaceProps}
          {...look}
          // A key that is `undefined` would replace the tonal ground on a phone.
          {...(bg !== undefined && { bg })}
          {...mergeOverrides(slotProps?.root, { style, className })}
          {...(isNavigation && { ...attributes, id })}
        >
          {startContent != null && (
            <StartContent {...mergeOverrides(slotProps?.startContent)} {...look}>
              {startContent}
            </StartContent>
          )}
          {hasScrollButtons && renderScrollButton(-1)}
          {isScrolling ? (
            <TabsScroller
              ref={(node: unknown) => {
                scroller.current = node as Scrollable | null
              }}
              horizontal={!isVertical}
              showsHorizontalScrollIndicator={hasVisibleScrollbar}
              showsVerticalScrollIndicator={hasVisibleScrollbar}
              scrollEventThrottle={16}
              onLayout={({ nativeEvent: { layout } }: TabLayoutEvent) => {
                const view = isVertical ? layout.height : layout.width
                setScroll((before) => ({ ...before, view }))
              }}
              onContentSizeChange={(width: number, height: number) => {
                const content = isVertical ? height : width
                setScroll((before) => ({ ...before, content }))
              }}
              onScroll={({ nativeEvent: { contentOffset } }: ScrollEvent) => {
                offset.current = isVertical ? contentOffset.y : contentOffset.x
                const at = offset.current
                setScroll((before) => ({ ...before, offset: at }))
              }}
            >
              {list}
            </TabsScroller>
          ) : (
            list
          )}
          {hasScrollButtons && renderScrollButton(1)}
          {endContent != null && (
            <EndContent {...mergeOverrides(slotProps?.endContent)} {...look}>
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
