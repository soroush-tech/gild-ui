# The Next.js registry

`@gild-ui/next` holds `StyleRegistry`, the style registry of the Next.js App Router, for an app with server components. Add it once, around the page, in the root layout. It collects the styles of each request, of the server components and of the client components, and writes them with the HTML, with the nonce of the request when the app has a strict style policy.

```sh
npm i @gild-ui/next
```

```tsx
import { StyleRegistry } from '@gild-ui/next'
```

It is a package of its own, released with Gild UI at the version of `@gild-ui/react`, so an app that does not use Next.js installs nothing of it: its peers are `next` (`^16.3.3`) and `react`. Up to 0.3 it was the entry `@gild-ui/react/next`; `npx @gild-ui/cli migrate` moves an app to the package. Without a `cache` prop the registry writes the rules of the library's one cache, the one `configure` of [`@gild-ui/react/engine`](./engine.md) sets up, so nothing else is passed to `StyleRegistry`.

```tsx
// app/layout.tsx
import { StyleRegistry } from '@gild-ui/next'
import { ThemeProvider } from '@gild-ui/react/ThemeProvider'
import './nonce'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <StyleRegistry>
          <ThemeProvider theme={theme}>{children}</ThemeProvider>
        </StyleRegistry>
      </body>
    </html>
  )
}
```

The registry is a client component, and the layout, a server component, renders it as it renders any client component. The package also exports the registry's props, `StyleRegistryProps`, and the type of their `cache`, `UmberCache`.

The `./nonce` module and the `proxy.ts` that sets the policy are in the setup guide of the package (`docs/consumer/setup.md`): the nonce source is `setNonceSource` from [`@gild-ui/react/engine`](./engine.md).
