'use client'

import { useContext, type KeyboardEvent, type MouseEvent } from 'react'
import { Icon } from '#src/Icon'
import { Tooltip } from '#src/Tooltip'
import { styled } from '@gild-ui/react-core/style/styled'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import type { TabProps } from '@gild-ui/react-core/Tabs/Tab/Tab.types'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { TabIndexContext, useTabsContext } from '@gild-ui/react-core/Tabs/TabsContext'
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

export type { TabIconPosition, TabProps } from '@gild-ui/react-core/Tabs/Tab/Tab.types'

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
})<TabStyleProps & { href?: string }>(tabLabelStyles)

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
 * one. It takes one `icon`, which `iconPosition` places on a side of its label.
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
  title,
  closeLabel,
  secondaryAction,
  className,
  style,
  slotProps,
  // Only `data-*` and `aria-*` are left: they name the tab, so they go to it, not to its box.
  ...attributes
}: Readonly<TabProps>) {
  const dp = useDefaultProps('Tab')
  const iconPlacement = icon == null ? undefined : iconPosition
  // Before the label above it or at its start, after it below it or at its end.
  const isIconFirst = iconPlacement === 'top' || iconPlacement === 'start'
  const iconSlot =
    icon == null ? null : (
      <IconSlot {...slotProps?.icon} aria-hidden>
        {icon}
      </IconSlot>
    )
  const isWrapped = isWrappedProp ?? dp.isWrapped ?? false
  const bg = bgProp ?? dp.bg
  const borderRadius = borderRadiusProp ?? dp.borderRadius
  const tabs = useTabsContext()
  const index = useContext(TabIndexContext)
  const value = valueProp ?? index
  const isSelected = tabs.selectedValue === value
  const { isNavigation, select, rowProps } = tabs
  // As a table cell's: the tab's own value, then its row's, then the theme's for every tab, then
  // the row's resolved one.
  const color = colorProp ?? rowProps.color ?? dp.color ?? tabs.color
  const textColor = textColorProp ?? rowProps.textColor ?? dp.textColor ?? tabs.textColor
  const size = sizeProp ?? rowProps.size ?? dp.size ?? tabs.size
  const selectedBg = selectedBgProp ?? rowProps.selectedBg ?? dp.selectedBg ?? tabs.selectedBg

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (disabled) {
      event.preventDefault()
      return
    }
    onClick?.(event)
    select(value)
  }

  const handleFocus = () => {
    if (tabs.shouldSelectOnFocus && !disabled && !isSelected) select(value)
  }

  const isClosable = closeLabel !== undefined
  const close = () => tabs.onTabClose?.(value)

  // A middle click closes a closable tab, as an editor's does - and doesn't start autoscroll.
  const handleMouseDown = (event: MouseEvent<HTMLElement>) => {
    if (isClosable && event.button === 1) event.preventDefault()
  }

  const handleAuxClick = (event: MouseEvent<HTMLElement>) => {
    if (isClosable && event.button === 1) close()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (isClosable && event.key === 'Delete') {
      event.preventDefault()
      close()
    }
  }

  const element = as ?? (href === undefined ? 'button' : 'a')
  const semantics = isNavigation
    ? { 'aria-current': isSelected ? ('page' as const) : undefined }
    : {
        role: 'tab',
        'aria-selected': isSelected,
        'aria-controls': tabs.getPanelId(value),
        tabIndex: value === tabs.focusableValue ? 0 : -1,
      }

  const styleProps = {
    variant: tabs.variant,
    color,
    textColor,
    sizeToken: size,
    isSelected,
    isDisabled: disabled,
    iconPlacement,
    isWrapped,
    fullWidth: tabs.fullWidth,
    isVertical: tabs.isVertical,
    hasDivider: tabs.hasDivider,
    selectedBg,
    bg,
    borderRadius,
    lineColor: tabs.selectedColor,
    rowPaddingTop: tabs.rowPaddingTop,
    rowPaddingBottom: tabs.rowPaddingBottom,
  }
  return (
    <TabRoot
      {...styleProps}
      role="presentation"
      {...mergeOverrides(slotProps?.root, { style, className })}
      data-tab-value={String(value)}
      data-tab-selected={isSelected || undefined}
    >
      <TabLabel
        {...slotProps?.label}
        {...attributes}
        {...semantics}
        as={element}
        id={tabs.getTabId(value)}
        type={element === 'button' ? 'button' : undefined}
        href={href}
        title={title}
        aria-disabled={disabled || undefined}
        aria-keyshortcuts={isClosable ? 'Delete' : undefined}
        data-tab
        {...styleProps}
        onClick={handleClick}
        onFocus={handleFocus}
        onMouseDown={handleMouseDown}
        onAuxClick={handleAuxClick}
        onKeyDown={handleKeyDown}
      >
        {isIconFirst && iconSlot}
        {label}
        {!isIconFirst && iconSlot}
      </TabLabel>
      {secondaryAction != null && (
        <SecondaryActionSlot {...slotProps?.secondaryAction}>{secondaryAction}</SecondaryActionSlot>
      )}
      {isClosable && (
        // Out of the tab order. The pointer's alone - hidden from assistive technology, with Delete
        // closing the focused tab (`aria-keyshortcuts`) - or, with `shouldAnnounceClose`, a button named
        // by `closeLabel`: a sibling of the tab, so nothing interactive is inside it.
        // Its label is shown as a hint, by a tooltip that holds nothing to use - not by a native `title`.
        <Tooltip title={closeLabel} isInteractive={false}>
          <TabClose
            {...slotProps?.close}
            type="button"
            isAnnounced={tabs.shouldAnnounceClose}
            aria-hidden={tabs.shouldAnnounceClose ? undefined : true}
            aria-label={tabs.shouldAnnounceClose ? closeLabel : undefined}
            tabIndex={-1}
            data-tab-close
            color={color}
            isSelected={isSelected}
            onClick={close}
          >
            <Icon name="close" size="0.75rem" color="inherit" />
          </TabClose>
        </Tooltip>
      )}
    </TabRoot>
  )
}
