import {
  Comment,
  Fragment,
  camelize,
  computed,
  defineComponent,
  h,
  inject,
  isVNode,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  ref,
  shallowRef,
  useId,
  watch,
  type ComponentPublicInstance,
  type Slot as VueSlot,
  type SlotsType,
  type VNode,
  type VNodeArrayChildren,
  type VNodeChild,
} from 'vue'
import { useStyleValue, useTheme } from '@umber-style/vue'
import { dir, keep } from '@umber-style/rtl'
import { themeDefault } from '@gild-ui/core/theme'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  getFocusableValue,
  getLargestSpace,
  getPanelId,
  getTabId,
  moveTabFocus,
  placeTabsIndicator,
  watchTabsIndicator,
  type TabsIndicatorWatch,
  scrollSelectedTabIntoView,
  type TabEntry,
} from '@gild-ui/shared/dom/tabs'
import { tabMenuRows } from '@gild-ui/shared/logic/Tabs'
import type { TabContextMenuRequest, TabRowProps, TabValue } from '@gild-ui/shared/props/Tabs'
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
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { Icon } from '../Icon'
import { ContextMenu, Menu, MenuItems } from '../Menu'
import type { MenuItemData } from '../Menu/MenuItems.types'
import { MenuItem } from '../MenuItem'
import { Tooltip } from '../Tooltip'
import { elementOf, isDisabled } from '../Tooltip/element'
import { View } from '../View'
import { TabScrollButton } from './TabScrollButton'
import {
  TabIndexProvider,
  TabListContext,
  TabsProvider,
  selectionOf,
  type TabsContextValue,
} from './TabsContext'
import { useTabsOverflow } from './useTabsOverflow'
import { useTabsScroll } from './useTabsScroll'
import type { TabsEmits, TabsProps, TabsSlots } from './Tabs.types'

const direction = { dir, keep }
const shouldForwardProp = tabsShouldForwardProp

const TabsRoot = styled('div', {
  name: 'Tabs',
  label: 'Tabs',
  shouldForwardProp,
  systemProps: [space, tabsSurfaceSystem],
})<TabsStyleProps>(tabsRootStyles(direction))

const TabsList = styled('div', {
  name: 'Tabs',
  slot: 'list',
  label: 'TabsList',
  shouldForwardProp: tabsListShouldForwardProp,
})<TabsStyleProps & TabsListProps>(tabsListStyles(direction))

const TabsIndicator = styled('span', {
  name: 'Tabs',
  slot: 'indicator',
  label: 'TabsIndicator',
  shouldForwardProp: tabsIndicatorShouldForwardProp,
})<TabsStyleProps & TabsIndicatorProps>(tabsIndicatorStyles(direction))

const StartContent = styled('div', {
  name: 'Tabs',
  slot: 'startContent',
  label: 'TabsStart',
  shouldForwardProp,
})<TabsStyleProps>(tabsStartContentStyles(direction))

const EndContent = styled('div', {
  name: 'Tabs',
  slot: 'endContent',
  label: 'TabsEnd',
  shouldForwardProp,
})<TabsStyleProps>(tabsEndContentStyles(direction))

// The button that opens the menu of the tabs that don't fit.
const OverflowButton = styled('button', {
  name: 'Tabs',
  slot: 'overflowButton',
  label: 'TabsOverflowButton',
  shouldForwardProp,
})<TabsStyleProps>(tabsOverflowButtonStyles(direction))

// A closable tab's close button, beside its row in the menu.
const OverflowClose = styled('button', {
  name: 'Tabs',
  slot: 'overflowClose',
  label: 'TabsOverflowClose',
  shouldForwardProp,
})<Pick<TabsStyleProps, 'color'>>(tabsOverflowCloseStyles)

type Reference = Element | ComponentPublicInstance | null

/** What a tab's menu row shows: its label as text or a slot. */
type Content = string | VueSlot | undefined

/** The children a slot renders, as React counts them: fragments opened, nothing left out but comments. */
function childrenOf(nodes: VNodeChild): VNodeChild[] {
  if (Array.isArray(nodes)) {
    return (nodes as VNodeArrayChildren).flatMap((node) => childrenOf(node as VNodeChild))
  }
  if (!isVNode(nodes)) return nodes == null || typeof nodes === 'boolean' ? [] : [nodes]
  if (nodes.type === Comment) return []
  return nodes.type === Fragment ? childrenOf(nodes.children as VNodeArrayChildren) : [nodes]
}

/** A child's props by their names in code: a template writes `close-label`, a render function `closeLabel`. */
const propsOf = (node: VNode): Record<string, unknown> =>
  Object.fromEntries(Object.entries(node.props ?? {}).map(([key, value]) => [camelize(key), value]))

/** A child's named slot, as a template or a render function gives it. */
const slotOf = (node: VNode, name: string): VueSlot | undefined =>
  (node.children as Record<string, VueSlot> | null)?.[name]

/** The value of the child at `index`: its own, or its position. */
const valueOf = (child: VNodeChild, index: number): TabValue =>
  isVNode(child) ? ((propsOf(child).value as TabValue | undefined) ?? index) : index

/** What the row reads of a tab: its menu rows are `MenuItemData`. */
type TabRowEntry = TabEntry<Content, readonly MenuItemData[]>

// What the tabs are, read from the children: each tab's value (its position when it has none),
// whether it can be reached, and what its menu row shows. Positions count every child, as the
// tabs' own positions do.
const readTabs = (children: VNodeChild[]): TabRowEntry[] =>
  children.flatMap((child, index) => {
    if (!isVNode(child) || typeof child.type === 'symbol') return []
    const props = propsOf(child)
    return [
      {
        value: valueOf(child, index),
        disabled: isDisabled(props.disabled),
        label: slotOf(child, 'label') ?? (props.label as string | undefined),
        icon: slotOf(child, 'icon'),
        closeLabel: props.closeLabel as string | undefined,
        contextMenuItems: props.contextMenuItems as readonly MenuItemData[] | undefined,
        color: props.color as TabEntry['color'],
        size: props.size as TabEntry['size'],
      },
    ]
  })

const draw = (content: Content) => (typeof content === 'function' ? content() : content)

// A tab of the row, told its place among the tabs.
const indexedTab = (child: VNodeChild, index: number) =>
  h(TabIndexProvider, { key: (isVNode(child) ? child.key : null) ?? index, index }, () => child)

/** What the overflow menu's close button of a closable tab is drawn with. */
interface OverflowCloseOptions {
  label: string
  slotProps: TabsProps['slotProps']
  color: TabEntry['color']
  onClose: () => void
}

// The pointer's, as a tab's is: a menu owns rows alone. Delete closes the row's tab, and with
// `shouldAnnounceClose` so does the Close row of its submenu.
const overflowClose = ({ label, slotProps, color, onClose }: OverflowCloseOptions) =>
  h(Tooltip, { title: label, isInteractive: false }, () =>
    h(
      OverflowClose,
      {
        ...mergeOverrides(slotProps?.overflowClose),
        type: 'button',
        color,
        'aria-hidden': true,
        tabindex: -1,
        onClick: onClose,
      },
      () => h(Icon, { name: 'close', size: '0.75rem', color: 'inherit' })
    )
  )

// The overflow menu's trigger. The label is shown as a hint by a tooltip, not a native `title`.
const overflowTrigger = (
  label: string | undefined,
  slotProps: TabsProps['slotProps'],
  styleProps: Record<string, unknown>
) =>
  h(Tooltip, { title: label, isInteractive: false }, () =>
    h(
      OverflowButton,
      {
        ...mergeOverrides(slotProps?.overflowButton),
        type: 'button',
        ...styleProps,
        'aria-label': label,
      },
      () => h(Icon, { name: 'expand_more', size: 'sm', color: 'inherit' })
    )
  )

/**
 * @description A row of tabs. By default a `tablist`: one tab in the page's tab order, the
 * arrow keys of its orientation moving between tabs, Enter or Space selecting (or moving
 * focus selecting, with `shouldSelectOnFocus`). With `as="nav"`, the same look as a
 * navigation, its current tab marked `aria-current="page"`. Content of the row's own sits
 * before and after the tabs (the `startContent` and `endContent` slots). `v-model` holds the
 * value; the template ref exposes `updateIndicator()` and `updateOverflow()`.
 */
export const Tabs = defineComponent<TabsProps, TabsEmits, string, SlotsType<TabsSlots>>(
  (props, { attrs, emit, expose, slots }) => {
    const theme = useTheme()
    const defaults = useDefaultProps('Tabs')
    const tabDefaults = useDefaultProps('Tab')
    // Rendered by a TabList, these tabs share its TabContext's ids - and so link to its panels.
    const tabList = inject(TabListContext, null)
    const own = ref<TabValue | null>(props.defaultValue ?? null)
    const ownId = useId()
    const baseId = tabList?.baseId ?? ownId
    const list = ref<Reference>(null)
    const indicator = ref<Reference>(null)
    const listElement = computed(() => elementOf(list.value))

    const isVertical = () => props.orientation === 'vertical'
    const isScrolling = () => props.overflowBehavior === 'scroll'
    const isFitting = () => props.overflowBehavior === 'menu'
    const selected = () => selectionOf(props, own.value)
    const select = (next: TabValue) => {
      own.value = next
      emit('update:modelValue', next)
      emit('change', next)
    }
    // A tab's menu, drawn here, after the list: a tablist owns tabs alone. It opens from the tab, which
    // has the focus then, so the menu gives it back as it closes.
    const contextMenu = shallowRef<TabContextMenuRequest<readonly MenuItemData[]> | null>(null)
    const openContextMenu = (request: TabContextMenuRequest<readonly MenuItemData[]>) => {
      contextMenu.value = request
    }
    const closeContextMenu = () => {
      contextMenu.value = null
    }

    // What the last render read of the children, for the measurements after it.
    let tabs: TabRowEntry[] = []
    let focusableValue: TabValue | null = null

    const scroll = useTabsScroll(listElement, isScrolling, isVertical)
    // The tabs that don't fit whole go to a menu at the list's end. The one in the page's tab
    // order - the selected tab, or the first enabled one - always stays in the row.
    const overflow = useTabsOverflow(
      listElement,
      isFitting,
      isVertical,
      () => tabs.map((tab) => tab.value),
      () => focusableValue
    )

    // The indicator sits under (or beside) the selected tab, measured after layout. Its move is two
    // live values: the indicator's class stays the same wherever it goes.
    const shift = useStyleValue(0)
    const scale = useStyleValue(0)
    const updateIndicator = () => {
      const line = elementOf(indicator.value)
      if (!line) return
      placeTabsIndicator(line, listElement.value as HTMLElement, isVertical(), (to) => {
        shift.value = to.shift
        scale.value = to.scale
      })
    }
    const updateOverflow = () => (isFitting() ? overflow.update() : scroll.update())
    expose({ updateIndicator, updateOverflow })
    onMounted(updateIndicator)
    onUpdated(updateIndicator)
    // A size that changes with no render - a web font arriving late, the container resizing - places it
    // again: the list and the selected tab are watched, the tab selected after each render.
    let indicatorWatch: TabsIndicatorWatch | undefined
    onMounted(() => {
      indicatorWatch = watchTabsIndicator(listElement.value as HTMLElement, updateIndicator)
      indicatorWatch.follow()
    })
    onUpdated(() => indicatorWatch?.follow())
    onBeforeUnmount(() => indicatorWatch?.stop())
    // A scrolling row brings the selected tab fully into view whenever the selection changes - by
    // scrolling the row alone: scrollIntoView would scroll the page to the row as well.
    const bringSelectedIntoView = () => {
      if (isScrolling()) scrollSelectedTabIntoView(listElement.value as HTMLElement, isVertical())
    }
    onMounted(bringSelectedIntoView)
    watch([isScrolling, isVertical, selected], bringSelectedIntoView, { flush: 'post' })

    return () => {
      const dp = defaults.value
      const tabDp = tabDefaults.value
      const variant = props.variant ?? dp.variant ?? 'underline'
      const color = props.color ?? dp.color ?? themeDefault(theme.value, 'color', 'primary')
      const size = props.size ?? dp.size ?? themeDefault(theme.value, 'size', 'md')
      const hasDivider =
        props.hasDivider ?? dp.hasDivider ?? (variant !== 'boxed' && variant !== 'tonal')
      // A boxed tab, and an enclosed one with no divider to outline it, stands out by its ground.
      const isFilled = variant === 'boxed' || (variant === 'enclosed' && !hasDivider)
      const selectedBg = props.selectedBg ?? dp.selectedBg ?? (isFilled ? 'paper' : undefined)
      const orientation = props.orientation ?? 'horizontal'
      const isNavigation = props.as === 'nav'
      const selectedValue = selected()
      const shouldAnnounceClose = props.shouldAnnounceClose ?? false
      const scrollButtons = props.scrollButtons ?? 'auto'

      const children = childrenOf(slots.default?.())
      tabs = readTabs(children)
      focusableValue = getFocusableValue(tabs, selectedValue)
      // The row's line - the indicator, the enclosed divider and every piece that draws it - is in
      // the selected tab's color, so it stays one line when that tab has a color of its own.
      const selectedTab = tabs.find((tab) => tab.value === selectedValue)
      const selectedColor = selectedTab?.color ?? props.color ?? tabDp.color ?? color
      // A row's tabs share its tallest top and bottom padding - a tab's own size sets its type and
      // its sides - so a smaller tab, stretched to the row's height, keeps its label on the others'
      // line. Down a column each tab keeps its own.
      const sizes = theme.value.sizes
      const tabSizes = tabs.map((tab) => sizes[tab.size ?? props.size ?? tabDp.size ?? size])
      const rowPaddingTop =
        getLargestSpace(tabSizes.map((tabSize) => tabSize.paddingTop)) ?? sizes[size].paddingTop
      const rowPaddingBottom =
        getLargestSpace(tabSizes.map((tabSize) => tabSize.paddingBottom)) ??
        sizes[size].paddingBottom
      // What was set on the row itself, for its tabs - it beats the theme's defaults for every tab.
      const rowProps: TabRowProps = {
        color: props.color,
        textColor: props.textColor,
        size: props.size,
        selectedBg: props.selectedBg,
      }
      const context: TabsContextValue = {
        selectedValue,
        focusableValue,
        select,
        onTabClose: (value) => emit('tabClose', value),
        shouldAnnounceClose,
        openContextMenu,
        getTabId: (value) => getTabId(baseId, value),
        // Only a TabList's TabContext holds TabPanels: without one, there is no panel to point at.
        getPanelId: (value) => (tabList ? getPanelId(baseId, value) : undefined),
        isNavigation,
        isVertical: isVertical(),
        variant,
        color,
        textColor: props.textColor,
        size,
        fullWidth: props.fullWidth ?? false,
        hasDivider,
        selectedBg,
        selectedColor,
        rowPaddingTop,
        rowPaddingBottom,
        rowProps,
        shouldSelectOnFocus: props.shouldSelectOnFocus ?? false,
        shouldShowScrollButtonsOnMobile: props.shouldShowScrollButtonsOnMobile ?? false,
      }

      const { slotProps, style } = props
      // `id`, `data-*` and `aria-*` go to the main element: the `tablist`, or the `nav` itself in a
      // navigation. The look - `style`, `class` and the space props - stays on the root.
      const { class: className, id, ...others }: Readonly<Record<string, unknown>> = attrs
      const [attributes, spaceProps] = splitAttributes(others)
      const styleProps = {
        variant,
        color: selectedColor,
        size,
        orientation,
        fullWidth: props.fullWidth ?? false,
        hasDivider,
      }

      const hasScrollButtons =
        isScrolling() &&
        (scrollButtons === 'always' ||
          (scrollButtons === 'auto' && scroll.state.value.isOverflowing))
      const ScrollButton = props.slots?.scrollButton ?? TabScrollButton
      const renderScrollButton = (towards: -1 | 1) => {
        const canScroll =
          towards === -1 ? scroll.state.value.canScrollStart : scroll.state.value.canScrollEnd
        return h(ScrollButton, {
          direction: towards === -1 ? 'start' : 'end',
          orientation,
          disabled: scrollButtons === 'always' && !canScroll,
          isHidden: scrollButtons === 'auto' && !canScroll,
          onClick: () => scroll.scrollByView(towards),
          ...mergeOverrides(slotProps?.scrollButton),
        })
      }

      // The arrow keys of its orientation, Home and End move between the tabs: a tablist's, not a
      // navigation's.
      const handleKeyDown = (event: KeyboardEvent) => {
        if (!isNavigation) {
          moveTabFocus(event.currentTarget as HTMLElement, event, isVertical())
        }
      }

      const hiddenTabs = tabs.filter((tab) => overflow.hidden.value.includes(tab.value))
      // Delete closes a closable tab's menu row, as it closes the tab in the row.
      const handleOverflowKeyDown = (event: KeyboardEvent) => {
        if (event.key !== 'Delete') return
        const row = (event.target as HTMLElement).dataset.value
        const tab = hiddenTabs.find((hidden) => String(hidden.value) === row)
        if (tab?.closeLabel === undefined) return
        event.preventDefault()
        emit('tabClose', tab.value)
      }
      // A hidden tab's row of the menu chooses it. A tab with a menu of its own keeps it there, as the
      // row's submenu (Right, Enter or the pointer opens it): its first row chooses the tab, its actions
      // follow - with `shouldAnnounceClose`, a closable tab's Close row last, as in the tab's own menu.
      const overflowRow = (tab: TabRowEntry) => {
        const choose = () => select(tab.value)
        const close = () => emit('tabClose', tab.value)
        const label = () => draw(tab.label) ?? draw(tab.icon)
        const menuItems: readonly MenuItemData[] = tabMenuRows(
          tab.contextMenuItems,
          shouldAnnounceClose && tab.closeLabel !== undefined
            ? { label: tab.closeLabel, onClick: close }
            : undefined
        )
        return h(
          MenuItem,
          {
            key: tab.value,
            value: tab.value,
            disabled: tab.disabled,
            onClick: choose,
          },
          {
            default: label,
            ...(menuItems.length > 0 && {
              submenu: () =>
                h(MenuItems, {
                  items: [{ label: label(), onClick: choose }, { type: 'divider' }, ...menuItems],
                }),
            }),
            ...(tab.closeLabel !== undefined && {
              secondaryAction: () =>
                overflowClose({
                  label: tab.closeLabel as string,
                  slotProps,
                  color: selectedColor,
                  onClose: close,
                }),
            }),
          }
        )
      }

      const root = h(
        TabsRoot,
        {
          ...spaceProps,
          ...styleProps,
          bg: props.bg,
          as: props.as ?? 'div',
          ...mergeOverrides(slotProps?.root, { style, class: className }),
          ...(isNavigation && { ...attributes, id }),
        },
        () => [
          slots.startContent
            ? h(
                StartContent,
                { ...mergeOverrides(slotProps?.startContent), ...styleProps },
                slots.startContent
              )
            : null,
          hasScrollButtons ? renderScrollButton(-1) : null,
          h(
            TabsList,
            {
              ...mergeOverrides(slotProps?.list),
              ...styleProps,
              ref: list,
              isCentered: props.isCentered ?? false,
              isScrolling: isScrolling(),
              isFitting: isFitting(),
              hasVisibleScrollbar: props.hasVisibleScrollbar ?? false,
              ...(!isNavigation && { ...attributes, id }),
              role: isNavigation ? undefined : 'tablist',
              'aria-orientation': isNavigation ? undefined : orientation,
              onKeydown: handleKeyDown,
            },
            () => [
              ...children.map((child, index) =>
                overflow.hidden.value.includes(valueOf(child, index))
                  ? null
                  : indexedTab(child, index)
              ),
              variant === 'underline'
                ? h(TabsIndicator, {
                    ...mergeOverrides(slotProps?.indicator),
                    ...styleProps,
                    shift,
                    scale,
                    ref: indicator,
                    'aria-hidden': true,
                  })
                : null,
            ]
          ),
          hasScrollButtons ? renderScrollButton(1) : null,
          hiddenTabs.length > 0
            ? h(View, { display: 'contents', onKeydown: handleOverflowKeyDown }, () =>
                h(
                  Menu,
                  { align: 'end' },
                  {
                    trigger: () => overflowTrigger(props.overflowLabel, slotProps, styleProps),
                    default: () => hiddenTabs.map(overflowRow),
                  }
                )
              )
            : null,
          slots.endContent
            ? h(
                EndContent,
                { ...mergeOverrides(slotProps?.endContent), ...styleProps },
                slots.endContent
              )
            : null,
          contextMenu.value
            ? h(ContextMenu, {
                isOpen: true,
                anchorPosition: contextMenu.value.point,
                items: contextMenu.value.items,
                'aria-label': contextMenu.value.label,
                onClose: closeContextMenu,
              })
            : null,
        ]
      )
      return h(TabsProvider, { tabs: context }, () => root)
    }
  },
  {
    name: 'Tabs',
    inheritAttrs: false,
    props: {
      ...declare(
        'value',
        'defaultValue',
        'modelValue',
        'as',
        'orientation',
        'variant',
        'color',
        'textColor',
        'size',
        'overflowBehavior',
        'overflowLabel',
        'scrollButtons',
        'bg',
        'selectedBg',
        'slots',
        'slotProps',
        'style'
      ),
      shouldAnnounceClose: flag,
      fullWidth: flag,
      isCentered: flag,
      shouldSelectOnFocus: flag,
      shouldShowScrollButtonsOnMobile: flag,
      hasVisibleScrollbar: flag,
      hasDivider: flag,
    },
    emits: { change: () => true, 'update:modelValue': () => true, tabClose: () => true },
    slots: {},
  }
)
