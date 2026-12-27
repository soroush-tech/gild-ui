'use client'

import {
  useContext,
  useRef,
  type AriaAttributes,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { middleClickClose } from '@gild-ui/shared/dom/tabs'
import { tabShouldForwardProp } from '@gild-ui/shared/styles/Tab'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { TOUCH_TARGET, touchSlop } from '@gild-ui/shared/hybrid/touch'
import {
  BaseInline,
  BasePressable,
  BaseText,
  BaseView,
  TextScope,
  focusNode,
  pressPoint,
  select,
  useContextPress,
  useKeyActions,
  type LayoutEvent,
} from '#src/base'
import { useTheme } from '#src/engine/styleEngine'
import { useDefaultProps } from '#src/hooks/useDefaultProps'
import { Icon } from '#src/Icon'
import { mergeOverrides } from '#src/style/overrides'
import { styled } from '#src/style/styled'
import { Tooltip } from '#src/Tooltip'
import {
  TabIndexContext,
  useTabLayout,
  useTabsContext,
  type TabsContextValue,
  type TabValue,
} from '../TabsContext'
import {
  tabCloseStyles,
  tabIconStyles,
  tabLabelColor,
  tabLabelStyles,
  tabRootStyles,
  tabTextStyles,
  type TabCloseStyleProps,
  type TabStyleProps,
} from './Tab.styles'
import type { TabProps } from '@gild-ui/react-core/Tabs/Tab/Tab.types'
import { tabMenuRows } from '@gild-ui/shared/logic/Tabs'
import type { PopoverPosition } from '@gild-ui/shared/props/Popover'

const TabRoot = styled(BaseView, {
  name: 'Tab',
  label: 'Tab',
  shouldForwardProp: tabShouldForwardProp,
})<TabStyleProps>(...tabRootStyles)

// The tab itself: a pressable, which a phone's pressed state needs as it is.
const TabLabel = styled(BasePressable, {
  name: 'Tab',
  slot: 'label',
  label: 'TabLabel',
  shouldForwardProp: tabShouldForwardProp,
})<TabStyleProps>(...tabLabelStyles)

const TabText = styled(BaseText, { label: 'TabText' })(tabTextStyles)

const IconSlot = styled(BaseInline, { name: 'Tab', slot: 'icon', label: 'TabIcon' })(tabIconStyles)

// The button that opens the tab's menu: the close button's look, beside it.
const TabMenuButton = styled(BasePressable, {
  name: 'Tab',
  slot: 'contextMenuButton',
  label: 'TabContextMenuButton',
  shouldForwardProp: tabShouldForwardProp,
})<TabCloseStyleProps>(...tabCloseStyles)

const TabClose = styled(BasePressable, {
  name: 'Tab',
  slot: 'close',
  label: 'TabClose',
  shouldForwardProp: tabShouldForwardProp,
})<TabCloseStyleProps>(...tabCloseStyles)

const isText = (node: ReactNode) => typeof node === 'string' || typeof node === 'number'

/**
 * What a tab is to assistive technology: in a tablist a `tab`, the selected one alone in the web's tab
 * order (the arrows move between them); in a navigation a button or a link, its current page marked.
 */
const tabSemantics = (
  tabs: TabsContextValue,
  value: TabValue,
  isSelected: boolean
): AriaAttributes & Pick<HTMLAttributes<HTMLElement>, 'role' | 'tabIndex'> =>
  tabs.isNavigation
    ? { 'aria-current': isSelected ? 'page' : undefined }
    : {
        role: 'tab',
        'aria-selected': isSelected,
        'aria-controls': tabs.getPanelId(value),
        tabIndex: select({ web: value === tabs.focusableValue ? 0 : -1, native: undefined }),
      }

/**
 * The close button: the pointer's alone on the web, hidden from assistive technology (Delete closes the
 * focused tab, and with `shouldAnnounceClose` the Close row of its menu); on a phone, which has no
 * Delete key, a named button, on the selected tab alone.
 */
const closeButtonProps = (closeLabel: TabProps['closeLabel'], isSelected: boolean) =>
  select({
    web: { 'aria-hidden': true, tabIndex: -1 },
    native: {
      'aria-label': closeLabel,
      'aria-hidden': isSelected ? undefined : true,
      disabled: !isSelected,
    },
  })

/**
 * The button that opens the tab's menu: the pointer's alone on the web, hidden from assistive technology
 * (Shift+F10 on the focused tab opens the same menu); on a phone, as its close button, a named button,
 * on the selected tab alone (a long press of the tab opens the menu too).
 */
const menuButtonProps = (contextMenuLabel: TabProps['contextMenuLabel'], isSelected: boolean) =>
  select({
    web: { 'aria-hidden': true, tabIndex: -1 },
    native: {
      'aria-label': contextMenuLabel,
      'aria-hidden': isSelected ? undefined : true,
      disabled: !isSelected,
    },
  })

/**
 * One tab of a `Tabs`. In a `tablist` it is a `tab` with `aria-selected` and `aria-controls`, the
 * selected one alone in the page's tab order on the web; in a navigation (`Tabs as="nav"`) a button or
 * a link marked `aria-current="page"` when it is the current one (`aria-selected` to a phone's screen
 * reader). It takes one `icon`, which `iconPosition` places on a side of its label. It tells its row
 * where it was laid out, and where its label sits in it, for the indicator. Its menu (`contextMenuItems`) opens from a button beside it,
 * from the focused tab by Shift+F10 or the context-menu key on the web, and by a long press on a phone;
 * its row draws it, outside the `tablist`. Its props are `@gild-ui/react`'s.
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
  contextMenuItems,
  contextMenuLabel,
  className,
  style,
  slotProps,
  // Only `data-*` and `aria-*` are left: they name the tab, so they go to it, not to its box.
  ...attributes
}: Readonly<TabProps>) {
  const theme = useTheme()
  // On a phone, the buttons beside the tab are a fingertip tall: the press is felt above and below them.
  const buttonSlop = touchSlop(TOUCH_TARGET, lengthInPoints(theme.icon.sm))
  const dp = useDefaultProps('Tab')
  const tabs = useTabsContext()
  const { report, reportLabel } = useTabLayout()
  const index = useContext(TabIndexContext)
  const value = valueProp ?? index
  const isSelected = tabs.selectedValue === value
  const { select: choose, rowProps } = tabs
  // As a table cell's: the tab's own value, then its row's, then the theme's for every tab, then the
  // row's resolved one.
  const color = colorProp ?? rowProps.color ?? dp.color ?? tabs.color
  const textColor = textColorProp ?? rowProps.textColor ?? dp.textColor ?? tabs.textColor
  const size = sizeProp ?? rowProps.size ?? dp.size ?? tabs.size
  const selectedBg = selectedBgProp ?? rowProps.selectedBg ?? dp.selectedBg ?? tabs.selectedBg
  const isWrapped = isWrappedProp ?? dp.isWrapped ?? false
  const iconPlacement = icon == null ? undefined : iconPosition
  // Before the label above it or at its start, after it below it or at its end.
  const isIconFirst = iconPlacement === 'top' || iconPlacement === 'start'

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (disabled) {
      event.preventDefault()
      return
    }
    onClick?.(event)
    choose(value)
  }

  const handleFocus = () => {
    if (tabs.shouldSelectOnFocus && !disabled && !isSelected) choose(value)
  }

  const isClosable = closeLabel !== undefined
  const close = () => tabs.onTabClose?.(value)
  // Delete closes the focused closable tab, on the web; a phone closes it by its button.
  const keys = useKeyActions(isClosable ? { Delete: close } : {})
  // The tab's menu opens from the tab, which has the focus then: its row draws it, which gives the
  // focus back to the tab. Shift+F10, the context-menu key and a right click on the web, a long press
  // on a phone - after the tab's own keys.
  // With `shouldAnnounceClose` a closable tab's menu ends with a row that closes it.
  const labelRef = useRef<unknown>(null)
  const menuItems = tabMenuRows(
    contextMenuItems,
    tabs.shouldAnnounceClose && isClosable ? { label: closeLabel, onClick: close } : undefined
  )
  const hasMenu = menuItems.length > 0
  // The button beside the tab opens its own rows; its close button is beside it.
  const hasMenuButton = (contextMenuItems?.length ?? 0) > 0
  const openMenu = (point: PopoverPosition) => {
    focusNode(labelRef.current)
    tabs.openContextMenu({ items: menuItems, label: contextMenuLabel, point })
  }
  const menuPress = useContextPress({ isEnabled: hasMenu, own: { ...keys }, onPress: openMenu })

  const styleProps: TabStyleProps = {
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
    bg: bgProp ?? dp.bg,
    borderRadius: borderRadiusProp ?? dp.borderRadius,
    rowPaddingTop: tabs.rowPaddingTop,
    rowPaddingBottom: tabs.rowPaddingBottom,
  }

  const semantics = tabSemantics(tabs, value, isSelected)
  const closeProps = closeButtonProps(closeLabel, isSelected)

  const iconSlot =
    icon == null ? null : (
      <IconSlot {...mergeOverrides(slotProps?.icon)} aria-hidden>
        {icon}
      </IconSlot>
    )
  const labelNode = isText(label) ? (
    <TabText lines={select({ web: undefined, native: isWrapped ? 2 : 1 })}>{label}</TabText>
  ) : (
    label
  )

  return (
    <TabRoot
      {...styleProps}
      role={select({ web: 'presentation', native: undefined })}
      {...mergeOverrides(slotProps?.root, { style, className })}
      data-tab-value={String(value)}
      data-tab-selected={isSelected || undefined}
      onLayout={(event: LayoutEvent) => report(value, event.nativeEvent.layout)}
    >
      <TextScope
        color={tabLabelColor(theme, styleProps)}
        fontSize={theme.sizes[size].fontSize}
        lineHeight="base"
        fontFamily="body"
      >
        <TabLabel
          {...mergeOverrides(slotProps?.label)}
          {...attributes}
          {...semantics}
          as={as}
          id={tabs.getTabId(value)}
          href={href}
          // A phone has no hover to show a title on, and no Delete key.
          title={select({ web: title, native: undefined })}
          aria-disabled={disabled || undefined}
          aria-haspopup={select({ web: hasMenu ? 'menu' : undefined, native: undefined })}
          aria-keyshortcuts={select({
            web:
              [isClosable && 'Delete', hasMenu && 'Shift+F10'].filter(Boolean).join(' ') ||
              undefined,
            native: undefined,
          })}
          disabled={select({ web: undefined, native: disabled })}
          data-tab
          {...styleProps}
          ref={labelRef}
          onLayout={(event: LayoutEvent) => reportLabel(value, event.nativeEvent.layout)}
          onClick={handleClick}
          onFocus={handleFocus}
          {...keys}
          {...menuPress}
          {...select({ web: middleClickClose(isClosable ? close : undefined), native: {} })}
        >
          {isIconFirst && iconSlot}
          {labelNode}
          {!isIconFirst && iconSlot}
        </TabLabel>
      </TextScope>
      {hasMenuButton && (
        // A sibling of the tab, as the close button is. Its label is shown as a hint, by a tooltip that
        // holds nothing to use (a long press on a phone).
        <Tooltip title={contextMenuLabel} isInteractive={false}>
          <TabMenuButton
            {...mergeOverrides(slotProps?.contextMenuButton)}
            {...menuButtonProps(contextMenuLabel, isSelected)}
            data-tab-menu
            color={color}
            isSelected={isSelected}
            hitSlop={buttonSlop}
            onClick={(event: MouseEvent<HTMLElement>) => openMenu(pressPoint(event))}
          >
            <Icon name="more_vert" size="0.75rem" color="inherit" />
          </TabMenuButton>
        </Tooltip>
      )}
      {isClosable && (
        // A sibling of the tab, so nothing interactive is inside it. Its label is shown as a hint, by a
        // tooltip that holds nothing to use (a long press on a phone), not by a native `title`.
        <Tooltip title={closeLabel} isInteractive={false}>
          <TabClose
            {...mergeOverrides(slotProps?.close)}
            {...closeProps}
            data-tab-close
            color={color}
            isSelected={isSelected}
            hitSlop={buttonSlop}
            onClick={close}
          >
            <Icon name="close" size="0.75rem" color="inherit" />
          </TabClose>
        </Tooltip>
      )}
    </TabRoot>
  )
}
