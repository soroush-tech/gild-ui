import { configure as configureNative, type NativePlugin } from 'umber-style/react-native'
import { HYBRID_LENGTH_KEYS, toPhoneTheme } from '@gild-ui/shared/hybrid/theme'
import { darkTheme } from '@gild-ui/shared/theme/themes'
import type { Configure } from './types'

/**
 * `configure` on a phone: the binding's, given the theme with its lengths read as numbers
 * (`lengthKeys`), the plugins (`rtl()` has a part for a phone) and the motion driver. `cache` is
 * accepted and ignored: a phone has no style sheet.
 */
export const configure: Configure = (...[options = {}]) => {
  const { serverTheme, plugins, animated } = options
  configureNative({
    serverTheme: toPhoneTheme(serverTheme ?? darkTheme) as never,
    lengthKeys: HYBRID_LENGTH_KEYS,
    plugins: plugins as readonly NativePlugin[] | undefined,
    animated,
  })
}
