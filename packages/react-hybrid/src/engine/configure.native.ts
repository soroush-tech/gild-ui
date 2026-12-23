import { toPhoneTheme } from '@gild-ui/shared/hybrid/theme'
import { darkTheme } from '@gild-ui/shared/theme/themes'
import { configureEngine } from './styleEngine'
import type { Configure } from './types'

/**
 * `configure` on a phone: the binding's, given the theme with its letter spacings in points (the
 * binding turns the lengths the theme writes with `px()` and `rem()` into numbers wherever they sit),
 * the plugins (`rtl()` has a part for a phone) and the motion driver. `cache` and
 * `hasServerStyleElements` are accepted and ignored: a phone has no style sheet and is not served.
 */
export const configure: Configure = (...[options = {}]) => {
  const { serverTheme, plugins, animated } = options
  configureEngine({ serverTheme: toPhoneTheme(serverTheme ?? darkTheme), plugins, animated })
}
