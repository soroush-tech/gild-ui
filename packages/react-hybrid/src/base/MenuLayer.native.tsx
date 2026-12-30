import { createElement } from 'react'
import { View } from 'react-native'
import { styled } from '@umber-style/react-native'
import type { Theme } from '@gild-ui/shared/theme/themes'
import { Backdrop } from '../Backdrop'
import { StyleSheet, type StyleTheme } from '../engine/styleEngine'
import { useDismiss } from './dismiss'
import { BasePortal } from './Portal'
import type { MenuLayerComponent } from './menu.types'

// Over the whole host, on the menu's layer, taking no touch of its own: the backdrop and the list do.
// The touch rule is in the object style: a view of the web (react-native-web) draws `box-none` from a
// style it compiles, and drops it from one a function gives.
const Layer = styled(View, { label: 'MenuLayer' })(
  { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, pointerEvents: 'box-none' },
  ({ theme, layer }: { theme: StyleTheme; layer: keyof Theme['zOrder'] }) => ({
    zIndex: theme.zOrder[layer],
  })
)

// A backdrop that is pressed and not seen: a press beside the list.
const sheet = StyleSheet.create({ clear: { opacity: 0 } })

/**
 * A menu's list over the screens (the `PortalHost`), on its layer, over a see-through backdrop whose
 * press closes it (`'blur'`); the back button and the screen reader's escape close it too
 * (`'escapeKey'`), the list opened last first.
 */
export const MenuLayer: MenuLayerComponent = ({ layer, onClose, children }) => {
  const { layerProps } = useDismiss({
    isOpen: true,
    onEscape: (event) => onClose(event as never, 'escapeKey'),
  })
  return createElement(
    BasePortal,
    null,
    createElement(
      Layer,
      { layer, ...layerProps } as never,
      createElement(Backdrop, {
        onClick: (event: unknown) => onClose(event as never, 'blur'),
        style: sheet.clear,
      }),
      children
    )
  )
}
