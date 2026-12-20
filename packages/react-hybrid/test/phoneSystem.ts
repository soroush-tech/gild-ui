import { vi, type Mock } from 'vitest'

// What the stand-in of `react-native` (`@gild-ui/react-native`'s, left as it is) lacks and the overlays of
// this package read on a phone: the system's back button, the direction of the layout, and the move of
// the screen reader to a view. The phone's run gives them to the stand-in (`vitest.setup.native.ts`), and
// a test drives them through these.

type BackListener = () => boolean | null | undefined

// The listeners of the back button, in the order they were added: the platform calls the last first.
const backListeners: BackListener[] = []

/** The platform's back button, as the overlays of a phone listen to it. */
interface BackHandlerStandIn {
  addEventListener: Mock<(name: string, listener: BackListener) => { remove: () => void }>
  exitApp: Mock<() => void>
}

export const BackHandler: BackHandlerStandIn = {
  addEventListener: vi.fn((_name: string, listener: BackListener) => {
    backListeners.push(listener)
    return {
      remove: () => {
        backListeners.splice(backListeners.lastIndexOf(listener), 1)
      },
    }
  }),
  exitApp: vi.fn(),
}

/** The system's back button: each listener from the last added, until one handles it. Whether one did. */
export const pressBack = (): boolean => backListeners.toReversed().some((listener) => listener())

/** The direction of the layout, which a test may turn. */
/** The platform's direction of the layout. */
interface I18nManagerStandIn {
  isRTL: boolean
  allowRTL: Mock<(allow: boolean) => void>
  forceRTL: Mock<(force: boolean) => void>
  swapLeftAndRightInRTL: Mock<(swap: boolean) => void>
  getConstants: () => { isRTL: boolean; doLeftAndRightSwapInRTL: boolean }
}

export const I18nManager: I18nManagerStandIn = {
  isRTL: false,
  allowRTL: vi.fn(),
  forceRTL: vi.fn(),
  swapLeftAndRightInRTL: vi.fn(),
  getConstants: () => ({ isRTL: I18nManager.isRTL, doLeftAndRightSwapInRTL: true }),
}

/** Lays out from right to left, or from left to right again. */
export const setRtl = (isRtl: boolean) => {
  I18nManager.isRTL = isRtl
}

// The built-in components the engine reads by name (`as` replaces one of them) and the stand-in does not
// draw: a mocked module throws on a name it lacks, where the platform's has each of them.
const undrawn = Object.fromEntries(
  [
    'Button',
    'FlatList',
    'ImageBackground',
    'KeyboardAvoidingView',
    'RefreshControl',
    'SectionList',
    'StatusBar',
    'Switch',
    'TouchableHighlight',
    'TouchableOpacity',
    'TouchableWithoutFeedback',
    'VirtualizedList',
  ].map((name) => [name, undefined])
)

/** The stand-in's module with these added: `AccessibilityInfo` gains `setAccessibilityFocus`, kept the same object. */
export const withPhoneSystem = <T extends { AccessibilityInfo: object }>(
  module: T
): T & { BackHandler: BackHandlerStandIn; I18nManager: I18nManagerStandIn } => {
  Object.assign(module.AccessibilityInfo, { setAccessibilityFocus: vi.fn() })
  return { ...undrawn, ...module, BackHandler, I18nManager }
}
