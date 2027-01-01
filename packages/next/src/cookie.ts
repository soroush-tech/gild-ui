// The theme cookies of a Next.js app. `themeCookie()`, the plugin of `configure` of `@gild-ui/react/engine`,
// keeps the choice of each theme switch in a cookie too. `readThemeChoices()`, awaited once in the root
// layout, a server component, reads those cookies for the request: `ThemeScript` after it, and the
// `StyleRegistry` below it, which gives them to every provider, render the theme the visitor chose. Both
// are the engine's, re-exported as they are: the engine's entry has a build for server components, which
// Next.js picks. An app takes them from here and never from the engine's packages.
export { readThemeChoices, themeCookie } from '@umber-style/next/cookie'
