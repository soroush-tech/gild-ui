# @gild-ui/next

[![npm version](https://img.shields.io/npm/v/@gild-ui/next.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/next)
[![coverage](https://codecov.io/gh/soroush-tech/gild-ui/branch/main/graph/badge.svg?flag=next)](https://app.codecov.io/gh/soroush-tech/gild-ui?flags%5B0%5D=next)
[![license](https://img.shields.io/npm/l/@gild-ui/next.svg?cacheSeconds=86400)](./LICENSE)

The style registry of Gild UI for the Next.js App Router. `StyleRegistry` collects the styles of each
request, of the server components and of the client components, and writes them with the HTML, so a
page is styled before any JavaScript runs, with the nonce of the request when the app has a strict
style policy.

```sh
npm i @gild-ui/next @gild-ui/react
```

It is a package of its own because it needs Next.js, which an app of another framework must not
install. Its peers are `@gild-ui/react`, `next` (16.3 or later) and `react`; it is released with the
rest of Gild UI, at the version of `@gild-ui/react`, and an app installs the two at the same version -
the package manager warns when they drift apart, as two copies of the engine would leave the registry
with nothing to write.

Client component: the registry is one, and a server component renders it, as the root layout does.

## Usage

Add it once, around the page, in the root layout, a server component:

```tsx
// app/layout.tsx
import { StyleRegistry } from '@gild-ui/next'
import type { ReactNode } from 'react'
import { Providers } from './Providers'
import { setup } from './setup'

// The build prerenders without calling register(), so the layout configures the engine too.
setup()

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <StyleRegistry>
          <Providers>{children}</Providers>
        </StyleRegistry>
      </body>
    </html>
  )
}
```

Without a `cache` prop, the registry writes the rules of the cache that `configure` of
`@gild-ui/react/engine` sets up, so nothing else is passed to it. The whole App Router setup - the
setup module, `Providers`, `ThemeScript`, and the nonce of a strict style policy - is in the
[setup guide](https://github.com/soroush-tech/gild-ui/blob/main/packages/react/docs/consumer/setup.md),
and the registry's page is [/react/next/](https://gild-ui.soroush.design/react/next/).

## Exports

| Name                 | What it is                                                                    |
| -------------------- | ----------------------------------------------------------------------------- |
| `StyleRegistry`      | The registry: a client component that wraps the page once, in the root layout |
| `StyleRegistryProps` | Its props: `children`, and `cache`, a cache other than the one of the engine  |
| `UmberCache`         | The type of that cache                                                        |

They are UmberStyle's, re-exported from `@umber-style/next`, so an app never imports the engine.

## Release notes

What changed in each version is in [`release-notes/`](https://github.com/soroush-tech/gild-ui/tree/main/packages/next/release-notes), one file per version, which the package ships too:
`node_modules/@gild-ui/next/release-notes/`.

## License

[MIT](./LICENSE)
