import type { GestureResponderEvent } from 'react-native'
import type {
  UseContextPress,
  PressPoint,
  FocusedNode,
  FocusNode,
  UseMenuFocusLeave,
  UseMenuSurfaceKeys,
  UseMenuTriggerKeys,
  UseMenuListKeys,
  UseMenuRow,
} from './menu.types'

// A phone's menu is worked by a finger: its views report no keys, its focus is the screen reader's,
// which moves by its own gestures, and its list is drawn over the screens, closed by its backdrop and
// the back button (`MenuLayer`). So the keys and the focus give nothing here.

const none = {}

/** Nothing on a phone: its views report no keys. */
export const useMenuSurfaceKeys: UseMenuSurfaceKeys = () => none

/** Nothing on a phone: a press beside the list is its backdrop's. */
export const useMenuFocusLeave: UseMenuFocusLeave = () => none

/** Nothing on a phone: a press of the trigger opens the menu. */
export const useMenuTriggerKeys: UseMenuTriggerKeys = () => none

/** A long press of the target, after its own handler, opens at the finger (`pageX`, `pageY`). */
export const useContextPress: UseContextPress = ({ isEnabled, own, onPress }) => ({
  onLongPress: (event: GestureResponderEvent) => {
    ;(own.onLongPress as ((event: GestureResponderEvent) => void) | undefined)?.(event)
    // Opened by the app, a long press is the app's.
    if (!isEnabled) return
    onPress({ top: event.nativeEvent.pageY, left: event.nativeEvent.pageX })
  },
})

/** Where the finger pressed the button (`pageX`, `pageY`), a point of the window. */
export const pressPoint: PressPoint = ({ nativeEvent }) => ({
  top: nativeEvent.pageY,
  left: nativeEvent.pageX,
})

/** Nothing on a phone: the screen reader keeps its place. */
export const focusNode: FocusNode = () => {}

/** Nothing on a phone: no element has a keyboard's focus. */
export const focusedNode: FocusedNode = () => null

/** Nothing on a phone: a finger presses the row it wants. */
export const useMenuListKeys: UseMenuListKeys = () => none

/** Nothing but its class names on a phone: a press opens a row's submenu, its backdrop closes it. */
export const useMenuRow: UseMenuRow = ({ className }) => ({
  className,
  rowProps: none,
  entryProps: none,
})
