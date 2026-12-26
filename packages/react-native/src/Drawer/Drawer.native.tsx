import { useEffect, useRef, useState } from 'react'
import { createShouldForwardProp } from '@soroush.tech/styled-system/should-forward-prop'
import type {
  DrawerAnchor,
  DrawerCloseReason,
  DrawerToggleAction,
} from '@gild-ui/shared/props/Drawer'
import type { SlideDirection } from '@gild-ui/shared/props/Slide'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import { getSurfaceRadius } from '@gild-ui/core/utils'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import type { DrawerProps } from '@gild-ui/react-core/Drawer/Drawer.types'
import { Paper } from '../Paper'
import { FocusTrap } from '../FocusTrap'
import { Portal } from '../Portal'
import { Slide } from '../Slide'
import { drawers } from './drawers'

// The phone's Drawer, over the same props as the web's. A phone has no `popover` element: the drawer is
// drawn into the app's `PortalHost`, over the screens, and slides in from its edge with `Slide` (the
// engine's motion driver). A `DrawerToggle` finds it by its `id`; a press outside it closes it
// (`'dismiss'`), as a click outside does on the web. What a document does (the scroll lock, the focus
// restore) the props that name it are accepted and not used; `shouldAutoFocus` and `shouldTrapFocus`
// are the phone's `FocusTrap`'s.

/** The edge the panel leaves the window by, which is the one it comes in from. */
const slideDirection: Record<DrawerAnchor, SlideDirection> = {
  left: 'left',
  right: 'right',
  top: 'up',
  bottom: 'down',
}

// Over the whole host, on the drawer's layer, taking no touch of its own; its children are laid out
// along the panel's axis, the panel at its edge.
const DrawerLayer = styled('div', {
  label: 'DrawerLayer',
  shouldForwardProp: createShouldForwardProp(['anchor']),
})(
  // The touch rule in the object style: react-native-web draws `box-none` from a style it compiles,
  // and drops it from one a function gives, so a closed drawer's layer took every press there.
  { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, pointerEvents: 'box-none' },
  ({ theme, anchor }: { theme: StyleTheme; anchor: DrawerAnchor }) => ({
    zIndex: theme.zOrder.drawer,
    flexDirection: anchor === 'left' || anchor === 'right' ? ('row' as const) : ('column' as const),
    justifyContent: anchor === 'left' || anchor === 'top' ? 'flex-start' : 'flex-end',
  })
)

// Over the whole host, behind the panel, while it is open: a press on it is a press outside.
const DrawerBackdrop = styled('button', {
  label: 'DrawerBackdrop',
  shouldForwardProp: createShouldForwardProp(['hasBackdrop']),
})(({ theme, hasBackdrop }: { theme: StyleTheme; hasBackdrop: boolean }) => ({
  position: 'absolute' as const,
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  backgroundColor: hasBackdrop ? theme.background.backdrop : 'transparent',
}))

// The panel: theme-customizable via `theme.components.Drawer.styleOverrides.root`. It fills the axis
// of its edge (the whole height of a side drawer, the whole width of a top or bottom one).
const DrawerPanel = styled('div', {
  name: 'Drawer',
  label: 'Drawer',
  shouldForwardProp: createShouldForwardProp(['anchor']),
})(({ anchor }: { anchor: DrawerAnchor }) =>
  anchor === 'left' || anchor === 'right' ? { height: '100%' } : { width: '100%' }
)

// Inside the panel's Paper, which draws the shadow and so does not cut off its content (iOS draws no
// shadow outside a view that clips): the content, cut off to the Paper's corners.
const DrawerClip = styled('div', { label: 'DrawerClip' })(({ theme }: { theme: StyleTheme }) => ({
  flexGrow: 1,
  flexShrink: 1,
  overflow: 'hidden' as const,
  borderRadius: getSurfaceRadius(theme),
}))

/**
 * @description A panel that slides in from an edge of the screen, over the screens, through the app's
 * `PortalHost`. A `DrawerToggle` opens it, a press outside closes it; it can be controlled with
 * `isOpen` / `onClose`.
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
  shouldAutoFocus = true,
  shouldTrapFocus = true,
  // What a document does: accepted and not used on a phone.
  shouldLockScroll: _shouldLockScroll,
  shouldRestoreFocus: _shouldRestoreFocus,
  className,
  style,
  ...rest
}: Readonly<DrawerProps>) {
  const [isShown, setIsShown] = useState(isOpen ?? false)
  // Controlled use: `isOpen` shows or hides it, and tells `onClose` nothing.
  const [lastIsOpen, setLastIsOpen] = useState(isOpen)
  if (isOpen !== lastIsOpen) {
    setLastIsOpen(isOpen)
    if (isOpen !== undefined) setIsShown(isOpen)
  }

  const close = (event: unknown, reason: DrawerCloseReason) => {
    setIsShown(false)
    onClose?.(event as Event, reason)
  }
  // What a `DrawerToggle` that names it does to it: closing by a toggle is a dismissal.
  const toggle = (action: DrawerToggleAction, event: unknown) => {
    const next = action === 'toggle' ? !isShown : action === 'show'
    if (isShown && !next) close(event, 'dismiss')
    else setIsShown(next)
  }
  const latestToggle = useRef(toggle)
  useEffect(() => {
    latestToggle.current = toggle
  })
  useEffect(() => {
    drawers.set(id, (action, event) => latestToggle.current(action, event))
    return () => {
      drawers.delete(id)
    }
  }, [id])

  return (
    <Portal>
      <DrawerLayer anchor={anchor}>
        {isShown ? (
          <DrawerBackdrop
            aria-hidden
            hasBackdrop={hasBackdrop}
            onClick={(event: unknown) => close(event, 'dismiss')}
          />
        ) : null}
        <Slide isShown={isShown} direction={slideDirection[anchor]} timeout={transitionDuration}>
          <DrawerPanel {...rest} id={id} anchor={anchor} {...mergeOverrides({ style, className })}>
            <Paper elevation={elevation} width="100%" height="100%">
              <DrawerClip>
                <FocusTrap
                  isEnabled={isShown}
                  shouldAutoFocus={shouldAutoFocus}
                  shouldTrapFocus={shouldTrapFocus}
                  shouldEnforceFocus={false}
                >
                  {children}
                </FocusTrap>
              </DrawerClip>
            </Paper>
          </DrawerPanel>
        </Slide>
      </DrawerLayer>
    </Portal>
  )
}
