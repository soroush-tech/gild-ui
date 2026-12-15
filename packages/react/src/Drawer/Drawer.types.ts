import type { ReactNode } from 'react'
import type { StyleOverride } from '#overrides'
import type {
  DrawerCloseReason,
  DrawerOwnProps,
  DrawerToggleOwnProps,
} from '@gild-ui/shared/props/Drawer'
import type { ButtonProps } from '../Button/Button.types'

export type {
  DrawerAnchor,
  DrawerCloseReason,
  DrawerOwnerState,
  DrawerSlot,
  DrawerThemeConfig,
} from '@gild-ui/shared/props/Drawer'

export interface DrawerProps extends DrawerOwnProps {
  /** The content of the drawer. */
  children: ReactNode
  /** Fired when the drawer closes by itself: Escape, a click outside, or its toggle. */
  onClose?: (event: Event, reason: DrawerCloseReason) => void
  className?: string
  /** Overrides the CSS of the panel: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
}

export interface DrawerToggleProps extends Omit<ButtonProps, 'href'>, DrawerToggleOwnProps {}
