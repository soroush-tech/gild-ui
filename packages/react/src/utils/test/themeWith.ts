import { createTheme, type Theme } from '@gild-ui/core/theme'
import { baseTheme } from '../../theme/themes'
import type { ThemeComponents } from '../../theme/themes'

/**
 * A test theme: the base theme, with the given token overrides, and `components` set the way an
 * app's `defineThemes` sets them. It does not call `defineThemes`, which would make the theme the
 * default theme every component without a provider reads.
 */
export const themeWith = (
  components: ThemeComponents,
  tokens: Parameters<typeof createTheme>[1] = {}
): Theme => {
  const theme = { ...createTheme(baseTheme, tokens), components }
  return theme
}
