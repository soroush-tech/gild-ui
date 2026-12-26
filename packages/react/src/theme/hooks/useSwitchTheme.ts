'use client'

// An app may reach the hook without a styled component.
import '@gild-ui/react-core/styleEngine'
import { useSwitchTheme as engineUseSwitchTheme } from '@umber-style/react'
import type { RegisteredThemes, SwitchTheme } from '@gild-ui/shared/theme/themeSet'

/**
 * The switch of a `ThemeProvider` given `themes`: the chosen name, and `setTheme` to choose another. With
 * no key it is the page's (the outermost provider with `themes`); with a `switchKey`, the switch of the
 * provider given that key. The names are the registered themes' (`Register`), or those of
 * `useSwitchTheme<typeof themes>()`.
 *
 * The name is undefined on a server and while the page hydrates, then the one `ThemeScript` applied; on
 * a page rendered only on the client, the default's name after mount while nothing is chosen; under a
 * provider given `theme`, that name after mount; `'system'` while the switch follows the system's
 * colour scheme, which `setTheme('system')` returns to where the provider follows it.
 * `setTheme` stores the choice in `localStorage` and writes the name on `<html>` (the provider's element
 * with a key): the page switches through CSS, so no styled component renders again; what reads the name
 * or `useTheme()` does.
 */
export function useSwitchTheme<Themes extends object = RegisteredThemes>(
  switchKey?: string
): SwitchTheme<Themes> {
  return engineUseSwitchTheme<Themes>(switchKey)
}
