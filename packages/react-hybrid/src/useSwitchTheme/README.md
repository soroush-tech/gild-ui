# useSwitchTheme

The switch of a `ThemeProvider` given `themes`: the chosen name and `setTheme` to choose another, for the
page (no key) or for the provider given a `switchKey`. Client hook.

```tsx
import { useSwitchTheme } from '@gild-ui/react-hybrid/useSwitchTheme'

const [name, setTheme] = useSwitchTheme()
setTheme(name === 'dark' ? 'light' : 'dark')
```

The names are the registered themes' (`setTheme('nope')` is a type error), or those of
`useSwitchTheme<typeof themes>()`. The hook of the [web's package](../../../react/docs/theming.md#several-themes-and-a-switch).

## On the web

`name` is `undefined` on a server and while the page hydrates, then the name `ThemeScript` applied (on a
page rendered only on the client, and on a phone, the default's name while nothing is chosen), or
`'system'` while the switch follows the system's colour scheme. Under a
provider given `theme`, it is that name after mount, on both platforms, and follows the prop.
`setTheme` stores the choice in `localStorage` and writes it on `<html>` (the provider's element with a
`switchKey`): the page switches through CSS, and no styled component renders again.

## On a phone

The choice is kept in memory: the app starts on the provider's `defaultTheme`, and `'system'` follows the
platform's colour scheme while nothing is chosen. A switch renders every component below the provider
again, with the theme of the name.
