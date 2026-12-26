'use client'

import type { ReactNode } from 'react'
import { deleteOverflowRow, type TabEntry } from '@gild-ui/shared/dom/tabs'
import { tabMenuRows } from '@gild-ui/shared/logic/Tabs'
import type { MenuItemData } from '@gild-ui/react-core/Menu/MenuItems/MenuItems.types'
import type { TabValue, TabsOrientation } from '@gild-ui/shared/props/Tabs'
import { tabsShouldForwardProp } from '@gild-ui/shared/styles/Tabs'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { BasePressable, BaseView, useKeyActions } from '#src/base'
import { Icon } from '#src/Icon'
import { Menu, MenuItems } from '#src/Menu'
import { MenuItem } from '#src/MenuItem'
import { mergeOverrides, type SlotOverride } from '#src/style/overrides'
import { styled } from '#src/style/styled'
import { Tooltip } from '#src/Tooltip'
import { tabsOverflowButtonStyles, tabsOverflowCloseStyles } from './Tabs.styles'

// The box of the menu, which takes no room of its own: its trigger sits in the row.
const OverflowBox = styled(BaseView, { label: 'TabsOverflow' })({
  display: 'contents',
})

// The button that opens the menu of the tabs that don't fit.
const OverflowButton = styled(BasePressable, {
  name: 'Tabs',
  slot: 'overflowButton',
  label: 'TabsOverflowButton',
  shouldForwardProp: tabsShouldForwardProp,
})(...tabsOverflowButtonStyles)

// A closable tab's close button, beside its row in the menu.
const OverflowClose = styled(BasePressable, {
  name: 'Tabs',
  slot: 'overflowClose',
  label: 'TabsOverflowClose',
  shouldForwardProp: tabsShouldForwardProp,
})(...tabsOverflowCloseStyles)

/** What the row reads of a tab: its menu rows are `MenuItemData`. */
export type TabRowEntry = TabEntry<ReactNode, readonly MenuItemData[]>

/** What the menu of a row's tabs that don't fit is given. */
export interface TabsOverflowMenuProps {
  /** The tabs that don't fit whole, in order. */
  hidden: readonly TabRowEntry[]
  /** Chooses a tab. */
  onSelect: (value: TabValue) => void
  /** Asked to close a closable tab. */
  onTabClose?: (value: TabValue) => void
  /** A closable tab's submenu ends with its Close row. */
  shouldAnnounceClose: boolean
  /** Names the button that opens the menu. */
  overflowLabel?: string
  /** The row's line: the selected tab's colour. */
  color: keyof Theme['palette']
  orientation: TabsOrientation
  slotProps?: { overflowButton?: SlotOverride; overflowClose?: SlotOverride }
}

/**
 * The menu of a row's tabs that don't fit whole (`overflowBehavior="menu"`), at the list's end: a
 * button named by `overflowLabel` opens it, a row chooses its tab, and a closable tab's row has its
 * close button beside it, which Delete presses on the web. A tab with a menu of its own keeps it there,
 * as its row's submenu (Right, Enter or the pointer opens it): its first row chooses the tab, its
 * actions follow. The web's alone: a phone's row scrolls.
 */
export function TabsOverflowMenu({
  hidden,
  onSelect,
  onTabClose,
  shouldAnnounceClose,
  overflowLabel,
  color,
  orientation,
  slotProps,
}: Readonly<TabsOverflowMenuProps>) {
  // Delete closes a closable tab's menu row, as it closes the tab in the row.
  const keys = useKeyActions({ Delete: deleteOverflowRow(hidden, onTabClose) })
  return (
    <OverflowBox {...keys}>
      <Menu
        align="end"
        trigger={
          // The label is shown as a hint by a tooltip, not a native `title`; the tooltip hands the
          // menu's clone on to the button.
          <Tooltip title={overflowLabel} isInteractive={false}>
            <OverflowButton
              {...mergeOverrides(slotProps?.overflowButton)}
              color={color}
              orientation={orientation}
              aria-label={overflowLabel}
            >
              <Icon name="expand_more" size="sm" color="inherit" />
            </OverflowButton>
          </Tooltip>
        }
      >
        {hidden.map((tab) => {
          const choose = () => onSelect(tab.value)
          const close = () => onTabClose?.(tab.value)
          const label = tab.label ?? tab.icon
          // With `shouldAnnounceClose`, a closable tab's Close row last, as in the tab's own menu.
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
                  <MenuItems
                    items={[{ label, onClick: choose }, { type: 'divider' }, ...menuItems]}
                  />
                )
              }
              secondaryAction={
                tab.closeLabel === undefined ? undefined : (
                  // The pointer's, as a tab's is: a menu owns rows alone. Delete closes the row's tab,
                  // and with `shouldAnnounceClose` so does the Close row of its submenu.
                  <Tooltip title={tab.closeLabel} isInteractive={false}>
                    <OverflowClose
                      {...mergeOverrides(slotProps?.overflowClose)}
                      color={color}
                      aria-hidden
                      focusable={false}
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
        })}
      </Menu>
    </OverflowBox>
  )
}
