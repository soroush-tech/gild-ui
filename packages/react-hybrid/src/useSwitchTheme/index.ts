import type { RegisteredThemes, SwitchTheme } from '@gild-ui/shared/theme/themeSet'

export type { SwitchTheme }
import { engineUseSwitchTheme } from '../engine/styleEngine'

/**
 * The switch of a `ThemeProvider` given `themes`: the chosen name and `setTheme`, for the page (no key) or
 * the provider given a `switchKey`. On the web through an attribute and `localStorage`; on a phone in
 * memory. The names are the registered themes', or those of `useSwitchTheme<typeof themes>()`.
 */
export function useSwitchTheme<Themes extends object = RegisteredThemes>(
  switchKey?: string
): SwitchTheme<Themes> {
  return engineUseSwitchTheme<Themes>(switchKey)
}
