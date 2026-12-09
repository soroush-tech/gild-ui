import '../bridge'
import type { Ref } from 'vue'
import { useSwitchTheme as engineUseSwitchTheme } from '@umber-style/vue'
import type { RegisteredThemes, ThemeName } from '@gild-ui/shared/theme/themeSet'

/**
 * What `useSwitchTheme` returns in Vue: a ref of the chosen name (undefined on a server and until the
 * component is mounted) and the function that chooses another.
 */
export type SwitchTheme<Themes = RegisteredThemes> = readonly [
  name: Readonly<Ref<ThemeName<Themes> | undefined>>,
  setTheme: (name: ThemeName<Themes>) => void,
]

/**
 * The switch of a `ThemeProvider` given `themes`, as `@gild-ui/react`'s hook: the chosen name (a ref) and
 * `setTheme`, for the page (no key) or the provider given a `switchKey`. Call it in `setup`. `setTheme`
 * stores the choice in `localStorage` and writes the name on `<html>` (the provider's element with a key):
 * the page switches through CSS, so no styled component renders again. The names are the registered
 * themes', or those of `useSwitchTheme<typeof themes>()`.
 */
export const useSwitchTheme: <Themes extends object = RegisteredThemes>(
  switchKey?: string
) => SwitchTheme<Themes> = engineUseSwitchTheme
