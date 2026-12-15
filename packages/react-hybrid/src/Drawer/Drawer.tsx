'use client'

import type { ComponentType } from 'react'
import { drawerShouldForwardProp } from '@gild-ui/shared/styles/Drawer'
import { BaseScrollView, BaseView } from '../base'
import { PanelLayer } from '../base/PanelLayer'
import { usePopoverPanel } from '../base/popoverPanel'
import { FocusTrap } from '../FocusTrap'
import { Paper } from '../Paper'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { drawerPanelStyles } from './Drawer.styles'
import type { DrawerProps } from '../../../react/src/Drawer/Drawer.types'

const DrawerPanel = styled(BaseView, {
  name: 'Drawer',
  label: 'Drawer',
  shouldForwardProp: drawerShouldForwardProp,
})(drawerPanelStyles) as unknown as ComponentType<Record<string, unknown>>

// What does not fit scrolls, inside the surface.
const DrawerScroll = styled(BaseScrollView, { label: 'DrawerScroll' })({
  flexGrow: 1,
  flexShrink: 1,
  minHeight: 0,
}) as unknown as ComponentType<Record<string, unknown>>

/**
 * A panel that slides in from an edge of the window. On the web it is an HTML `popover`: a
 * `DrawerToggle` opens it, and Escape or a press outside closes it, with no script at all; with one,
 * `isOpen` and `onClose` control it, the focus moves in and is kept, and the page's scroll is locked.
 * On a phone it is drawn over the screens and slides in; a `DrawerToggle` finds it by its `id`, and the
 * back button or a press outside closes it. Its props are `@gild-ui/react`'s.
 */
export function Drawer({
  id,
  children,
  isOpen,
  onClose,
  anchor = 'left',
  elevation = 16,
  transitionDuration = 225,
  hasBackdrop = true,
  shouldLockScroll = true,
  shouldAutoFocus = true,
  shouldTrapFocus = true,
  shouldRestoreFocus = true,
  className,
  style,
  ...rest
}: Readonly<DrawerProps>) {
  const { isShown, panelProps, dismiss } = usePopoverPanel(id, {
    isOpen,
    onClose,
    shouldLockScroll,
  })
  return (
    <PanelLayer
      isShown={isShown}
      anchor={anchor}
      hasBackdrop={hasBackdrop}
      duration={transitionDuration}
      onDismiss={dismiss}
    >
      <DrawerPanel
        {...rest}
        {...panelProps}
        id={id}
        anchor={anchor}
        duration={transitionDuration}
        hasBackdrop={hasBackdrop}
        {...mergeOverrides({ style, className })}
      >
        <Paper elevation={elevation} width="100%" height="100%">
          <DrawerScroll>
            <FocusTrap
              isEnabled={isShown}
              shouldAutoFocus={shouldAutoFocus}
              shouldTrapFocus={shouldTrapFocus}
              shouldEnforceFocus={false}
              shouldRestoreFocus={shouldRestoreFocus}
            >
              {children}
            </FocusTrap>
          </DrawerScroll>
        </Paper>
      </DrawerPanel>
    </PanelLayer>
  )
}
