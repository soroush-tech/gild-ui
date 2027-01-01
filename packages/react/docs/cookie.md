# The cookie entry

`@gild-ui/react/cookie` holds `themeCookie()`, the plugin of `configure` that lets a server render the theme the visitor chose: it keeps each choice of a theme switch in a cookie too, which the browser sends with every request, and gives the providers the choices of the page. It loads no server module, so the setup module that the server and the browser share imports it.

```ts
import { themeCookie } from '@gild-ui/react/cookie'
```

## `themeCookie`

Give it to the `plugins` of the app's one [`configure`](./engine.md#configure), beside any other plugin:

```ts
// src/theme/setup.ts
import { configure } from '@gild-ui/react/engine'
import { themeCookie } from '@gild-ui/react/cookie'
import { themes } from './themes'

export function setup(): void {
  configure({ serverTheme: themes.light, plugins: [themeCookie()] })
}
```

- **On the server** it gives the providers the choices of the request that `withThemeCookies` of [`@gild-ui/react/server`](./server.md#withthemecookies-the-theme-the-visitor-chose) runs the render with. It writes nothing there.
- **In the browser** it gives them the choices that `themeAttributes` put on `<html>` (`data-umber-choices`), so the page hydrates with what the server rendered, and writes the cookie at each switch: one cookie for each switch, `umber.<storage key>`, for a year, `SameSite=Lax`, `Secure` on HTTPS.
- **The browser's stored choice wins.** Where the cookie and `localStorage` differ (say, after `localStorage` was cleared), `ThemeScript` shows the stored choice, else the default, before the first paint, and the cookie is written again or expired once the provider has mounted.

It is UmberStyle's, re-exported as it is. A Next.js app takes the one of [`@gild-ui/next/cookie`](./next.md#theme-cookies), with `readThemeChoices()`; a Nuxt app, the one of `@gild-ui/nuxt/cookie`.
