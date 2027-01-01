# The server entry

`@gild-ui/react/server` collects the styles a server render used, so the HTML can carry them in its head, and runs a render with the theme cookies of its request: a Vike, Astro or other server-rendered or prerendered app, with no server components. It is for server code only: it loads `@umber-style/server`, which the package depends on, and `withThemeCookies` needs `node:async_hooks`, so the published package closes it to a browser build, and a client bundle that imports it fails at build time.

```ts
import { styleServer, withThemeCookies } from '@gild-ui/react/server'
```

## `styleServer`

The extraction of the cache of the configured engine ([`configure`](./engine.md), `getStyleCache()`; the library's own by default). It reads the cache and changes nothing, so one instance serves every request, also at the same time. Importing the entry uses nothing: the instance is made on the first call, so the app's `setup()` has run by then.

| Function                               | Gives                                                                                         |
| -------------------------------------- | --------------------------------------------------------------------------------------------- |
| `extractCriticalToChunks(html)`        | The CSS the page needs, in chunks: the global rules, then the rules of the classes in `html`. |
| `constructStyleTagsFromChunks(chunks)` | The `<style data-umber>` elements of the chunks, as text, with the nonce of the cache if any. |
| `extractCritical(html)`                | The same CSS in one piece, with the ids it covers.                                            |
| `renderStylesToString(html)`           | `html` with the style elements put first: after its `<head>` when it has one.                 |

Render the page under `<CacheProvider value={getStyleCache()}>` first, then extract:

```tsx
import { renderToString } from 'react-dom/server'
import { CacheProvider, getStyleCache } from '@gild-ui/react/engine'
import { styleServer } from '@gild-ui/react/server'

const html = renderToString(
  <CacheProvider value={getStyleCache()}>
    <App />
  </CacheProvider>
)
const styles = styleServer.constructStyleTagsFromChunks(styleServer.extractCriticalToChunks(html))
// put `styles` in the head of the page, and `html` in its body
```

A server render with no `CacheProvider` above it writes a `<style>` element for the classes of each styled element into the HTML, as streaming and server components need. An app that renders without one and puts the CSS into the head with `styleServer` turns those off, once, in its setup module, so the page holds each rule once:

```ts
configure({ serverTheme: themes.light, hasServerStyleElements: false })
```

An app on the Next.js App Router does not use this: it collects its styles with [`StyleRegistry`](./next.md).

## `withThemeCookies`: the theme the visitor chose

The server cannot read `localStorage`, so it renders the default theme, and `ThemeScript` shows the stored one before the first paint. A cookie tells the server the choice. Three names do it, with the app's one `configure`:

- **`themeCookie()`** of [`@gild-ui/react/cookie`](./cookie.md), in the `plugins` of `configure`, keeps each choice of a switch in a cookie too, and gives the providers the choices of the page. It loads no server module: it goes in the setup module that the server and the browser share.
- **`withThemeCookies(cookieHeader, render)`** of `@gild-ui/react/server` runs one server render with the `Cookie` header of its request: one line around the render. The providers read the choices there, also after an `await` and in a stream, and renders that run at the same time each keep their own. It returns what `render` returns.
- **`themeAttributes(options)`** of `@gild-ui/react/ThemeScript` gives the attributes of `<html>`, called inside `withThemeCookies`: the chosen name (else the default) and `data-umber-choices`, the choices the browser hydrates with. It takes the options of `ThemeScript`. Called outside `withThemeCookies` it gives the default.

```ts
// src/theme/setup.ts, the module the server and the browser share
import { configure } from '@gild-ui/react/engine'
import { themeCookie } from '@gild-ui/react/cookie'
import { themes } from './themes'

export function setup(): void {
  configure({ serverTheme: themes.light, plugins: [themeCookie()] })
}
```

In Vike the header is `pageContext.headers?.cookie`, and the page is rendered for each request (`prerender: false`):

```tsx
// src/pages/+onRenderHtml.tsx
import { renderToString } from 'react-dom/server'
import { styleServer, withThemeCookies } from '@gild-ui/react/server'
import { themeAttributes, ThemeScript } from '@gild-ui/react/ThemeScript'
import { dangerouslySkipEscape, escapeInject } from 'vike/server'
import type { OnRenderHtmlSync } from 'vike/types'
import { PageShell } from './PageShell'

const options = { names: ['light', 'dark'], defaultTheme: 'light' }

export const onRenderHtml: OnRenderHtmlSync = (pageContext) => {
  // What renders with the cookies of this request is called inside: the providers, `themeAttributes`
  // and `ThemeScript` read them there.
  const { html, attributes, script } = withThemeCookies(pageContext.headers?.cookie, () => ({
    html: renderToString(<PageShell pageContext={pageContext} />),
    // The names and the values are checked by themeAttributes.
    attributes: Object.entries(themeAttributes(options))
      .map(([name, value]) => ` ${name}="${value}"`)
      .join(''),
    script: renderToString(<ThemeScript {...options} />),
  }))
  const { extractCriticalToChunks, constructStyleTagsFromChunks } = styleServer
  const styles = constructStyleTagsFromChunks(extractCriticalToChunks(html))
  return escapeInject`<!doctype html>
<html lang="en"${dangerouslySkipEscape(attributes)}>
  <head>
    ${dangerouslySkipEscape(script)}
    ${dangerouslySkipEscape(styles)}
  </head>
  <body>
    <div id="root">${dangerouslySkipEscape(html)}</div>
  </body>
</html>`
}
```

The browser needs nothing handed to it: `hydrateRoot` as before, and the plugin reads the choices from `<html>`. `<ThemeProvider themes={themes} defaultTheme="light">` takes nothing for them, and `useSwitchTheme` gives the chosen name from the first render.

- **The HTML differs from one visitor to the next**: send it with `Cache-Control: private` or `Vary: Cookie`, or a shared cache gives one visitor the theme of another.
- **`withThemeCookies` stays in the server's module.** It is Node only; a module that the browser loads never imports `@gild-ui/react/server`.
- **Keep `ThemeScript`.** With the plugin it corrects a stale cookie before the first paint, and its text is the same for every request, so a policy can allow it by hash.
- **The browser's stored choice wins.** Where the cookie and `localStorage` differ, the script corrects the attribute, the provider shows the stored choice once it has mounted, and the cookie is written again.
- **A prerendered page has no request to read**: keep `ThemeScript` alone there. The plugin can stay; such a page renders and hydrates with no choice.
- **Next.js** takes `themeCookie` and `readThemeChoices` of [`@gild-ui/next/cookie`](./next.md#theme-cookies) instead, and needs no `withThemeCookies`.
