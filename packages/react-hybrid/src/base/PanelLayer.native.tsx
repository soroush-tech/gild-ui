import type { ComponentType, ReactElement, ReactNode } from 'react'
import { View } from 'react-native'
import { styled } from '@umber-style/react-native'
import type { DrawerAnchor } from '@gild-ui/shared/props/Drawer'
import { Backdrop } from '../Backdrop'
import { StyleSheet, type StyleTheme } from '../engine/styleEngine'
import { Slide } from '../Slide'
import type { SlideDirection } from '../Slide/Slide.types'
import { BasePortal } from './Portal'
import type { PanelLayerComponent } from './popoverPanel.types'

/** The edge the panel leaves the window by, which is the one it comes in from. */
const SLIDE: Record<DrawerAnchor, SlideDirection> = {
  left: 'left',
  right: 'right',
  top: 'up',
  bottom: 'down',
}

// Over the whole host, on the drawer's layer, taking no touch of its own; the panel at its edge. The
// touch rule is in the object style: a view of the web (react-native-web) draws `box-none` from a style
// it compiles, and drops it from one a function gives, so a closed drawer's layer took every press.
const Layer = styled(View, { label: 'PanelLayer' })(
  { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, pointerEvents: 'box-none' },
  ({ theme, anchor }: { theme: StyleTheme; anchor: DrawerAnchor }) => ({
    zIndex: theme.zOrder.drawer,
    flexDirection: anchor === 'left' || anchor === 'right' ? 'row' : 'column',
    justifyContent: anchor === 'left' || anchor === 'top' ? 'flex-start' : 'flex-end',
  })
) as unknown as ComponentType<{ anchor: DrawerAnchor; children?: ReactNode }>

// A backdrop that is pressed and not seen, with `hasBackdrop` off.
const sheet = StyleSheet.create({ clear: { opacity: 0 } })

/**
 * The panel over the screens, at its edge, sliding in and out; while shown, behind it, a backdrop
 * (see-through with `hasBackdrop` off) whose press is a press outside.
 */
export const PanelLayer: PanelLayerComponent = ({
  isShown,
  anchor,
  hasBackdrop,
  duration,
  onDismiss,
  children,
}) => (
  <BasePortal>
    <Layer anchor={anchor}>
      {isShown && <Backdrop onClick={onDismiss} style={hasBackdrop ? undefined : sheet.clear} />}
      <Slide isShown={isShown} direction={SLIDE[anchor]} timeout={duration}>
        {children as ReactElement}
      </Slide>
    </Layer>
  </BasePortal>
)
