# ThemeScript

The inline script that puts the stored theme on `<html>` before the first paint, for the head of a page a
server renders. It has no hook and no context, so a server component renders it.

```tsx
import { ThemeScript } from '@gild-ui/react-hybrid/ThemeScript'

;<html lang="en" suppressHydrationWarning>
  <head>
    <ThemeScript names={['light', 'dark']} defaultTheme="system" nonce={nonce} />
  </head>
  ...
</html>
```

`names`, `defaultTheme`, and `attribute`, `storageKey` and `system` when the provider changes them, are
those of the `ThemeProvider` given `themes`; `nonce` is the nonce of a strict script policy. The script of
the [web's package](../../../react/docs/theming.md#several-themes-and-a-switch).

The entry also has `themeScript`, the text of the script for the `index.html` of a page rendered only in the
browser, and `themeAttributes(options)`, the attributes of `<html>` for a server render: the default name
here, since this package has no theme cookies yet (the web's package reads them: [the server
entry](../../../react/docs/server.md#withthemecookies-the-theme-the-visitor-chose)).

## On a phone

It renders nothing: there is no page to paint before the app runs, and the provider shows the chosen
theme from its first render.
