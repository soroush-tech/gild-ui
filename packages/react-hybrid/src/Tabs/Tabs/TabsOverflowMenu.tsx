'use client'

import type { ComponentType, ReactNode } from 'react'
import { deleteOverflowRow, type TabEntry } from '@gild-ui/shared/dom/tabs'
import type { TabValue, TabsOrientation } from '@gild-ui/shared/props/Tabs'
import { tabsShouldForwardProp } from '@gild-ui/shared/styles/Tabs'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { BasePressable, BaseView, useKeyActions } from '../../base'
import { Icon } from '../../Icon'
import { Menu } from '../../Menu'
import { MenuItem } from '../../MenuItem'
import { mergeOverrides, type SlotOverride } from '../../style/overrides'
import { styled } from '../../style/styled'
import { Tooltip } from '../../Tooltip'
import { tabsOverflowButtonStyles, tabsOverflowCloseStyles } from './Tabs.styles'

type Loose = ComponentType<Record<string, unknown>>

// The box of the menu, which takes no room of its own: its trigger sits in the row.
const OverflowBox = styled(BaseView, { label: 'TabsOverflow' })({
  display: 'contents',
}) as unknown as Loose

// The button that opens the menu of the tabs that don't fit.
const OverflowButton = styled(BasePressable, {
  name: 'Tabs',
  slot: 'overflowButton',
  label: 'TabsOverflowButton',
  shouldForwardProp: tabsShouldForwardProp,
})(...tabsOverflowButtonStyles) as unknown as Loose

// A closable tab's close button, beside its row in the menu.
const OverflowClose = styled(BasePressable, {
  name: 'Tabs',
  slot: 'overflowClose',
  label: 'TabsOverflowClose',
  shouldForwardProp: tabsShouldForwardProp,
})(...tabsOverflowCloseStyles) as unknown as Loose

/** What the menu of a row's tabs that don't fit is given. */
export interface TabsOverflowMenuProps {
  /** The tabs that don't fit whole, in order. */
  hidden: readonly TabEntry<ReactNode>[]
  /** Chooses a tab. */
  onSelect: (value: TabValue) => void
  /** Asked to close a closable tab. */
  onTabClose?: (value: TabValue) => void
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
 * close button beside it, which Delete presses on the web. The web's alone: a phone's row scrolls.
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
        onSelect={onSelect}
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
        {hidden.map((tab) => (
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
                    {...mergeOverrides(slotProps?.overflowClose)}
                    color={color}
                    aria-hidden={shouldAnnounceClose ? undefined : true}
                    aria-label={shouldAnnounceClose ? tab.closeLabel : undefined}
                    focusable={false}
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
    </OverflowBox>
  )
}
