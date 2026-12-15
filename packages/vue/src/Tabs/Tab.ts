import { defineComponent, h, inject, type SlotsType } from 'vue'
import { dir, keep } from '@umber-style/rtl'
import {
  tabCloseStyles,
  tabIconStyles,
  tabLabelStyles,
  tabRootStyles,
  tabSecondaryActionStyles,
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

const SecondaryActionSlot = styled('div', {
  name: 'Tab',
  slot: 'secondaryAction',
  label: 'TabSecondaryAction',
})(tabSecondaryActionStyles)

const TabClose = styled('button', {
  name: 'Tab',
  slot: 'close',
  label: 'TabClose',
  shouldForwardProp,
})<TabCloseStyleProps>(tabCloseStyles)

const IconSlot = styled('span', { name: 'Tab', slot: 'icon', label: 'TabIcon' })(tabIconStyles)

/**
 * @description One tab of a `Tabs`. In a `tablist` it is a `tab` with `aria-selected` and
 * `aria-controls`, the selected one alone in the page's tab order; in a navigation
 * (`Tabs as="nav"`) a button or link marked `aria-current="page"` when it is the current
 * one. It takes one icon (the `icon` slot), which `iconPosition` places on a side of its label.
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
      const handleKeyDown = (event: KeyboardEvent) => {
        if (isClosable && event.key === 'Delete') {
          event.preventDefault()
          close()
        }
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
              'aria-keyshortcuts': isClosable ? 'Delete' : undefined,
              'data-tab': true,
              ...styleProps,
              onClick: handleClick,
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
          slots.secondaryAction
            ? h(
                SecondaryActionSlot,
                mergeOverrides(slotProps?.secondaryAction),
                slots.secondaryAction
              )
            : null,
          isClosable
            ? // Out of the tab order. The pointer's alone - hidden from assistive technology, with
              // Delete closing the focused tab (`aria-keyshortcuts`) - or, with `shouldAnnounceClose`,
              // a button named by `closeLabel`: a sibling of the tab, so nothing interactive is
              // inside it. Its label is shown as a hint, by a tooltip that holds nothing to use.
              h(Tooltip, { title: props.closeLabel, isInteractive: false }, () =>
                h(
                  TabClose,
                  {
                    ...mergeOverrides(slotProps?.close),
                    type: 'button',
                    isAnnounced: tabs.shouldAnnounceClose,
                    'aria-hidden': tabs.shouldAnnounceClose ? undefined : true,
                    'aria-label': tabs.shouldAnnounceClose ? props.closeLabel : undefined,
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
