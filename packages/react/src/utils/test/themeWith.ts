import { createTheme, type Theme, type ThemeOverride } from '@gild-ui/core/theme'
import { darkTheme } from '@gild-ui/shared/theme/themes'
import type { ThemeComponents } from '@gild-ui/shared/theme/themes'

/**
 * A test theme: the dark theme, with the given token overrides, and `components` set the way an
 * app's `defineThemes` sets them. It does not call `defineThemes`, which would make the theme the
 * default theme every component without a provider reads.
 */
export const themeWith = (components: ThemeComponents, tokens: ThemeOverride = {}): Theme => {
  const theme = { ...createTheme(darkTheme, tokens), components }
  return theme
}
