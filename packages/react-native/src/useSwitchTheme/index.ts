import '../bridge'
import { useSwitchTheme as nativeUseSwitchTheme } from '@umber-style/react-native'
import type { RegisteredThemes, SwitchTheme } from '@gild-ui/shared/theme/themeSet'

export type { SwitchTheme }

/**
 * The switch of a `ThemeProvider` given `themes`, with the same names as `@gild-ui/react`'s: the chosen
 * name, and `setTheme` to choose another, for the page (no key) or the provider given a `switchKey`. A
 * phone keeps the choice in memory, and every component below the provider renders again with its theme.
 */
export function useSwitchTheme<Themes extends object = RegisteredThemes>(
  switchKey?: string
): SwitchTheme<Themes> {
  return nativeUseSwitchTheme<Themes>(switchKey)
}
