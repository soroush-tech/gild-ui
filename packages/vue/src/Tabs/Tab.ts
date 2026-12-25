import { defineComponent, h, inject, type SlotsType } from 'vue'
import { dir, keep } from '@umber-style/rtl'
import { isContextMenuKey } from '@gild-ui/shared/dom/menu'
import { tabMenuPoint } from '@gild-ui/shared/dom/tabs'
import { tabMenuRows } from '@gild-ui/shared/logic/Tabs'
import type { PopoverPosition } from '@gild-ui/shared/props/Popover'
import {
  tabCloseStyles,
  tabIconStyles,
  tabLabelStyles,
  tabRootStyles,
  tabShouldForwardProp,
  type TabCloseStyleProps,
  type TabStyleProps,
} from '@gild-ui/shared/styles/Tab'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { Icon } from '../Icon'
import { Tooltip } from '../Tooltip'
import { TabIndexContext, useTabsContext } from './TabsContext'
import type { TabEmits, TabProps, TabSlots } from './Tab.types'
import type { MenuItemData } from '../Menu/MenuItems.types'

const shouldForwardProp = tabShouldForwardProp

const TabRoot = styled('div', {
  name: 'Tab',
  label: 'Tab',
  shouldForwardProp,
})<TabStyleProps>(tabRootStyles({ dir, keep }))

const TabLabel = styled('button', {
  name: 'Tab',
  slot: 'label',
  label: 'TabLabel',
  shouldForwardProp,
})<TabStyleProps>(tabLabelStyles)

const TabClose = styled('button', {
  name: 'Tab',
  slot: 'close',
  label: 'TabClose',
  shouldForwardProp,
})<TabCloseStyleProps>(tabCloseStyles)

// The button that opens the tab's menu: the close button's look, beside it.
const TabMenuButton = styled('button', {
  name: 'Tab',
  slot: 'contextMenuButton',
  label: 'TabContextMenuButton',
  shouldForwardProp,
})<TabCloseStyleProps>(tabCloseStyles)

const IconSlot = styled('span', { name: 'Tab', slot: 'icon', label: 'TabIcon' })(tabIconStyles)

/**
 * @description One tab of a `Tabs`. In a `tablist` it is a `tab` with `aria-selected` and
 * `aria-controls`, the selected one alone in the page's tab order; in a navigation
 * (`Tabs as="nav"`) a button or link marked `aria-current="page"` when it is the current
 * one. It takes one icon (the `icon` slot), which `iconPosition` places on a side of its label.
 * Its menu (`contextMenuItems`) opens from a button beside it, the pointer's, and from the focused tab
 * by Shift+F10 or the context-menu key; its row draws it, outside the `tablist`.
 */
export const Tab = defineComponent<TabProps, TabEmits, string, SlotsType<TabSlots>>(
  (props, { attrs, emit, slots }) => {
    const defaults = useDefaultProps('Tab')
    const tabsContext = useTabsContext()
    // Given with the row: a tab outside one has thrown above.
    const index = inject(TabIndexContext) as () => number

    return () => {
      const tabs = tabsContext.value
      const dp = defaults.value
      const value = props.value ?? index()
      const disabled = props.disabled ?? false
      const isSelected = tabs.selectedValue === value
      const { isNavigation, select, rowProps } = tabs
      const iconPlacement = slots.icon === undefined ? undefined : (props.iconPosition ?? 'top')
      // Before the label above it or at its start, after it below it or at its end.
      const isIconFirst = iconPlacement === 'top' || iconPlacement === 'start'
      // As a table cell's: the tab's own value, then its row's, then the theme's for every tab, then
      // the row's resolved one.
      const color = props.color ?? rowProps.color ?? dp.color ?? tabs.color
      const textColor = props.textColor ?? rowProps.textColor ?? dp.textColor ?? tabs.textColor
      const size = props.size ?? rowProps.size ?? dp.size ?? tabs.size
      const selectedBg = props.selectedBg ?? rowProps.selectedBg ?? dp.selectedBg ?? tabs.selectedBg
      const isClosable = props.closeLabel !== undefined
      const close = () => tabs.onTabClose?.(value)

      const handleClick = (event: MouseEvent) => {
        if (disabled) {
          event.preventDefault()
          return
        }
        emit('click', event)
        select(value)
      }
      const handleFocus = () => {
        if (tabs.shouldSelectOnFocus && !disabled && !isSelected) select(value)
      }
      // A middle click closes a closable tab, as an editor's does - and doesn't start autoscroll.
      const handleMouseDown = (event: MouseEvent) => {
        if (isClosable && event.button === 1) event.preventDefault()
      }
      const handleAuxClick = (event: MouseEvent) => {
        if (isClosable && event.button === 1) close()
      }
      // The tab's menu opens from the focused tab: its row draws it, which gives the focus back to it.
      // With `shouldAnnounceClose` a closable tab's menu ends with a row that closes it.
      const menuItems: readonly MenuItemData[] = tabMenuRows(
        props.contextMenuItems,
        tabs.shouldAnnounceClose && isClosable
          ? { label: props.closeLabel, onClick: close }
          : undefined
      )
      const hasMenu = menuItems.length > 0
      // The pointer's button opens the tab's own rows; its close button is beside it.
      const hasMenuButton = (props.contextMenuItems?.length ?? 0) > 0
      const openMenu = (point: PopoverPosition) => {
        document.getElementById(tabs.getTabId(value))?.focus()
        tabs.openContextMenu({ items: menuItems, label: props.contextMenuLabel, point })
      }
      const handleKeyDown = (event: KeyboardEvent) => {
        if (isClosable && event.key === 'Delete') {
          event.preventDefault()
          close()
        }
        if (hasMenu && isContextMenuKey(event)) {
          event.preventDefault()
          openMenu(tabMenuPoint(event.currentTarget))
        }
      }
      // A right click opens the tab's menu at the pointer, the browser's own held back.
      const handleContextMenu = (event: MouseEvent) => {
        if (!hasMenu) return
        event.preventDefault()
        openMenu({ top: event.clientY, left: event.clientX })
      }

      const element = props.as ?? (props.href === undefined ? 'button' : 'a')
      const semantics = isNavigation
        ? { 'aria-current': isSelected ? 'page' : undefined }
        : {
            role: 'tab',
            'aria-selected': isSelected,
            'aria-controls': tabs.getPanelId(value),
            tabindex: value === tabs.focusableValue ? 0 : -1,
          }
      const styleProps = {
        variant: tabs.variant,
        color,
        textColor,
        sizeToken: size,
        isSelected,
        isDisabled: disabled,
        iconPlacement,
        isWrapped: props.isWrapped ?? dp.isWrapped ?? false,
        fullWidth: tabs.fullWidth,
        isVertical: tabs.isVertical,
        hasDivider: tabs.hasDivider,
        selectedBg,
        bg: props.bg ?? dp.bg,
        borderRadius: props.borderRadius ?? dp.borderRadius,
        lineColor: tabs.selectedColor,
        rowPaddingTop: tabs.rowPaddingTop,
        rowPaddingBottom: tabs.rowPaddingBottom,
      }
      const { slotProps, style } = props
      // `class` goes to the box; the rest - `data-*` and `aria-*` - name the tab, so they go to it.
      const { class: className, ...attributes }: Readonly<Record<string, unknown>> = attrs
      const icon =
        iconPlacement === undefined
          ? null
          : h(IconSlot, { ...mergeOverrides(slotProps?.icon), 'aria-hidden': true }, slots.icon)
      return h(
        TabRoot,
        {
          ...styleProps,
          role: 'presentation',
          ...mergeOverrides(slotProps?.root, { style, class: className }),
          'data-tab-value': String(value),
          'data-tab-selected': isSelected || undefined,
        },
        () => [
          h(
            TabLabel,
            {
              ...mergeOverrides(slotProps?.label),
              ...attributes,
              ...semantics,
              as: element,
              id: tabs.getTabId(value),
              type: element === 'button' ? 'button' : undefined,
              href: props.href,
              title: props.title,
              'aria-disabled': disabled || undefined,
              'aria-haspopup': hasMenu ? 'menu' : undefined,
              'aria-keyshortcuts':
                [isClosable && 'Delete', hasMenu && 'Shift+F10'].filter(Boolean).join(' ') ||
                undefined,
              'data-tab': true,
              ...styleProps,
              onClick: handleClick,
              onContextmenu: handleContextMenu,
              onFocus: handleFocus,
              onMousedown: handleMouseDown,
              onAuxclick: handleAuxClick,
              onKeydown: handleKeyDown,
            },
            () => [
              isIconFirst ? icon : null,
              slots.label?.() ?? props.label,
              isIconFirst ? null : icon,
            ]
          ),
          hasMenuButton
            ? // The pointer's, as the close button is: hidden from assistive technology and out of
              // the tab order, as a tablist owns tabs alone - Shift+F10 on the focused tab opens the
              // same menu.
              h(Tooltip, { title: props.contextMenuLabel, isInteractive: false }, () =>
                h(
                  TabMenuButton,
                  {
                    ...mergeOverrides(slotProps?.contextMenuButton),
                    type: 'button',
                    'aria-hidden': true,
                    tabindex: -1,
                    'data-tab-menu': true,
                    color,
                    isSelected,
                    onClick: (event: MouseEvent) => openMenu(tabMenuPoint(event.currentTarget)),
                  },
                  () => h(Icon, { name: 'more_vert', size: '0.75rem', color: 'inherit' })
                )
              )
            : null,
          isClosable
            ? // The pointer's alone: out of the tab order and hidden from assistive technology, as a
              // tablist owns tabs alone. Delete closes the focused tab (`aria-keyshortcuts`), and with
              // `shouldAnnounceClose` so does the Close row of its menu (Shift+F10). Its label is shown
              // as a hint, by a tooltip that holds nothing to use.
              h(Tooltip, { title: props.closeLabel, isInteractive: false }, () =>
                h(
                  TabClose,
                  {
                    ...mergeOverrides(slotProps?.close),
                    type: 'button',
                    'aria-hidden': true,
                    tabindex: -1,
                    'data-tab-close': true,
                    color,
                    isSelected,
                    onClick: close,
                  },
                  () => h(Icon, { name: 'close', size: '0.75rem', color: 'inherit' })
                )
              )
            : null,
        ]
      )
    }
  },
  {
    name: 'Tab',
    inheritAttrs: false,
    props: {
      ...declare(
        'value',
        'label',
        'iconPosition',
        'bg',
        'borderRadius',
        'color',
        'textColor',
        'size',
        'selectedBg',
        'href',
        'as',
        'title',
        'closeLabel',
        'contextMenuItems',
        'contextMenuLabel',
        'slotProps',
        'style'
      ),
      isWrapped: flag,
      disabled: flag,
    },
    emits: { click: () => true },
    slots: {},
  }
)
