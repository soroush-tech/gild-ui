import { configure as configureNative, type AnimatedDriver } from '@umber-style/react-native'
import { resetForTests } from '@umber-style/react-native/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { phoneTheme } from '../phoneTheme'

// The motion driver of the tests of the components that animate (Skeleton, the progress bars): what a
// style animates stays in the style the platform is given, as it is written; a style for reduced
// motion has none of it.

const isMotionKey = (key: string) => key.startsWith('animation') || key.startsWith('transition')

/** A motion driver that keeps the motion keys as they are, and drops them for reduced motion. */
export const animationDriver: AnimatedDriver = {
  bind: () => ({
    translate: () => {},
    reduce: (style) =>
      Object.fromEntries(Object.entries(style).filter(([key]) => !isMotionKey(key))),
    wrap: (component) => component,
    // No shared value in these tests.
    useValue: vi.fn(),
    isValue: vi.fn().mockReturnValue(false),
  }),
}

/** Configures the binding as `configure` does, with the motion driver of the tests on. */
export const configureWithAnimation = () => {
  resetForTests()
  configureNative({ serverTheme: phoneTheme(darkTheme), animated: animationDriver })
}
