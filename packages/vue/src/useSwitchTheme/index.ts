import '../bridge'
import type { Ref } from 'vue'
import { useSwitchTheme as engineUseSwitchTheme } from '@umber-style/vue'
import type { RegisteredThemes, ThemeName } from '@gild-ui/shared/theme/themeSet'

/**
 * What `useSwitchTheme` returns in Vue: a ref of the chosen name (undefined on a server and until the
 * component is mounted, `'system'` while the switch follows the system's colour scheme) and the function
 * that chooses another, or `'system'` to follow the system again.
 */
export type SwitchTheme<Themes = RegisteredThemes> = readonly [
  name: Readonly<Ref<ThemeName<Themes> | 'system' | undefined>>,
  setTheme: (name: ThemeName<Themes> | 'system') => void,
]

/**
 * The switch of a `ThemeProvider` given `themes`, as `@gild-ui/react`'s hook: the chosen name (a ref) and
 * `setTheme`, for the page (no key) or the provider given a `switchKey`. Call it in `setup`. `setTheme`
 * stores the choice in `localStorage` and writes the name on `<html>` (the provider's element with a key):
 * the page switches through CSS, so no styled component renders again. The names are the registered
 * themes', or those of `useSwitchTheme<typeof themes>()`.
 */
export function useSwitchTheme<Themes extends object = RegisteredThemes>(
  switchKey?: string
): SwitchTheme<Themes> {
  return engineUseSwitchTheme<Themes>(switchKey)
}
