import '../bridge'
import {
  configure as configureNative,
  type AnimatedDriver,
  type NativePlugin,
} from '@umber-style/react-native'
import type { Register } from '@gild-ui/core/theme'
import type { ConfigureOptions as WebConfigureOptions } from '../../../react/src/engine/configure'
import { phoneTheme } from '../phoneTheme'
import { darkTheme, type Theme } from '@gild-ui/shared/theme/themes'

// The tokens of a theme that hold lengths. The binding turns `px`, `rem` and plain numbers under these
// keys into numbers; `letterSpacings` is added to the binding's own list (see `phoneTheme`).
const lengthKeys = ['space', 'sizes', 'radii', 'fontSizes', 'borderWidths', 'letterSpacings']

/**
 * The options of the web's `configure`, with the plugins of a phone (`rtl()` is one, and so is any plugin
 * that has `native`) and its motion driver.
 */
export type ConfigureOptions<T = Theme> = Omit<WebConfigureOptions<T>, 'plugins'> & {
  /** What each style a styled component resolves goes through, in order: `[rtl()]` flips what the platform does not mirror under `Direction`. None by default. */
  plugins?: readonly NativePlugin[]
  /**
   * `animated` of `@gild-ui/react-native/animated`: the `animation*` and `transition*` keys of a style then
   * run, through react-native-reanimated. Without it a transition changes at once.
   */
  animated?: AnimatedDriver
}

/**
 * Configures the styling, once for the whole program, in the `setup` module of the app:
 * `configure({ serverTheme: themes.light })`, the call `@gild-ui/react/engine` takes, so one setup
 * module runs on the web and on a phone. `serverTheme` is the theme of anything with no provider above
 * it. `plugins` is the list of plugins of a phone (`rtl()` is one), and `animated` the motion driver of
 * `@gild-ui/react-native/animated`, which runs the transitions and animations. `cache` is accepted
 * and ignored: there is no style sheet to write on a phone.
 */
export function configure<T extends Theme = Theme>(
  ...args: Register extends { themes: unknown }
    ? [options: Readonly<ConfigureOptions<T>>]
    : [options?: Readonly<ConfigureOptions<T>>]
): void
export function configure({
  serverTheme,
  plugins,
  animated,
}: { serverTheme?: Theme; plugins?: readonly NativePlugin[]; animated?: AnimatedDriver } = {}) {
  configureNative({
    serverTheme: phoneTheme(serverTheme ?? darkTheme),
    lengthKeys,
    plugins,
    animated,
  })
}
