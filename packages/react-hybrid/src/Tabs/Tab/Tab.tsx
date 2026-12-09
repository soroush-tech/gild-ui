'use client'

import { useContext, type ComponentType, type MouseEvent, type ReactNode } from 'react'
import { middleClickClose } from '@gild-ui/shared/dom/tabs'
import { tabShouldForwardProp } from '@gild-ui/shared/styles/Tab'
import {
  BaseInline,
  BasePressable,
  BaseText,
  BaseView,
  TextScope,
  select,
  useKeyActions,
  type LayoutEvent,
} from '../../base'
import { useTheme } from '../../engine/styleEngine'
import { useDefaultProps } from '../../hooks/useDefaultProps'
import { Icon } from '../../Icon'
import { mergeOverrides } from '../../style/overrides'
import { styled } from '../../style/styled'
import { Tooltip } from '../../Tooltip'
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
  tabSecondaryActionStyles,
  tabTextStyles,
  type TabCloseStyleProps,
  type TabStyleProps,
} from './Tab.styles'
import type { TabProps } from '../../../../react/src/Tabs/Tab/Tab.types'

type Loose = ComponentType<Record<string, unknown>>

const TabRoot = styled(BaseView, {
  name: 'Tab',
  label: 'Tab',
  shouldForwardProp: tabShouldForwardProp,
})<TabStyleProps>(...tabRootStyles) as unknown as Loose

// The tab itself: a pressable, which a phone's pressed state needs as it is.
const TabLabel = styled(BasePressable, {
  name: 'Tab',
  slot: 'label',
  label: 'TabLabel',
  shouldForwardProp: tabShouldForwardProp,
})<TabStyleProps>(...tabLabelStyles) as unknown as Loose

const TabText = styled(BaseText, { label: 'TabText' })(tabTextStyles) as unknown as Loose

const IconSlot = styled(BaseInline, { name: 'Tab', slot: 'icon', label: 'TabIcon' })(
  tabIconStyles
) as unknown as Loose

const SecondaryActionSlot = styled(BaseView, {
  name: 'Tab',
  slot: 'secondaryAction',
  label: 'TabSecondaryAction',
})(tabSecondaryActionStyles) as unknown as Loose

const TabClose = styled(BasePressable, {
  name: 'Tab',
  slot: 'close',
  label: 'TabClose',
  shouldForwardProp: tabShouldForwardProp,
})<TabCloseStyleProps>(...tabCloseStyles) as unknown as Loose

const isText = (node: ReactNode) => typeof node === 'string' || typeof node === 'number'

/**
 * What a tab is to assistive technology: in a tablist a `tab`, the selected one alone in the web's tab
 * order (the arrows move between them); in a navigation a button or a link, its current page marked.
 */
const tabSemantics = (tabs: TabsContextValue, value: TabValue, isSelected: boolean) =>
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
 * focused tab), or when it `isAnnounced` a button named by `closeLabel`; on a phone, which has no Delete
 * key, always a named button, on the selected tab alone.
 */
const closeButtonProps = (
  isAnnounced: boolean | undefined,
  closeLabel: TabProps['closeLabel'],
  isSelected: boolean
) =>
  select({
    web: {
      'aria-hidden': isAnnounced ? undefined : true,
      'aria-label': isAnnounced ? closeLabel : undefined,
      tabIndex: -1,
    },
    native: {
      'aria-label': closeLabel,
      'aria-hidden': isSelected ? undefined : true,
      disabled: !isSelected,
    },
  })

/**
 * One tab of a `Tabs`. In a `tablist` it is a `tab` with `aria-selected` and `aria-controls`, the
 * selected one alone in the page's tab order on the web; in a navigation (`Tabs as="nav"`) a button or
 * a link marked `aria-current="page"` when it is the current one (`aria-selected` to a phone's screen
 * reader). It takes one `icon`, which `iconPosition` places on a side of its label. It tells its row
 * where it was laid out, for the indicator. Its props are `@gild-ui/react`'s.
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
  const theme = useTheme()
  const dp = useDefaultProps('Tab')
  const tabs = useTabsContext()
  const { report } = useTabLayout()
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
  const isAnnounced = tabs.shouldAnnounceClose
  const closeProps = closeButtonProps(isAnnounced, closeLabel, isSelected)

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
        color={tabLabelColor(theme as never, styleProps)}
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
          aria-keyshortcuts={select({ web: isClosable ? 'Delete' : undefined, native: undefined })}
          disabled={select({ web: undefined, native: disabled })}
          data-tab
          {...styleProps}
          onClick={handleClick}
          onFocus={handleFocus}
          {...keys}
          {...select({ web: middleClickClose(isClosable ? close : undefined), native: {} })}
        >
          {isIconFirst && iconSlot}
          {labelNode}
          {!isIconFirst && iconSlot}
        </TabLabel>
      </TextScope>
      {secondaryAction != null && (
        <SecondaryActionSlot {...mergeOverrides(slotProps?.secondaryAction)}>
          {secondaryAction}
        </SecondaryActionSlot>
      )}
      {isClosable && (
        // A sibling of the tab, so nothing interactive is inside it. Its label is shown as a hint, by a
        // tooltip that holds nothing to use (a long press on a phone), not by a native `title`.
        <Tooltip title={closeLabel} isInteractive={false}>
          <TabClose
            {...mergeOverrides(slotProps?.close)}
            {...closeProps}
            isAnnounced={isAnnounced}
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
