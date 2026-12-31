# The server entry

`@gild-ui/react/server` collects the styles a server render used, so the HTML can carry them in its head: a Vike, Astro or other server-rendered or prerendered app, with no server components. It is for server code only: it loads `@umber-style/server`, which the package depends on, and the published package closes it to a browser build, so a client bundle that imports it fails at build time.

```ts
import { styleServer } from '@gild-ui/react/server'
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
