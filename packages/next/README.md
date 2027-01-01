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
`withGild`, the build-time compiler for `next.config.ts`, is at `@gild-ui/next/config`, and its
run-time half, `compiled()`, at `@gild-ui/next/runtime`. The theme cookies, which let the server
render the theme the visitor chose, are at `@gild-ui/next/cookie`.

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

## Compile styles at build time

`next build` with Turbopack writes the static CSS of the app's own styled components to CSS files, so
the browser does not work those rules out when the page starts. The build runs Vite, an optional peer
that the app adds (`npm i -D vite`); an app that does not use `withGild` installs none. Wrap the
config in `withGild`:

```ts
// next.config.ts
import type { NextConfig } from 'next'
import { withGild } from '@gild-ui/next/config'

const nextConfig: NextConfig = {}

export default withGild(nextConfig)
```

and add `compiled()` to the plugins of `configure`, in the setup module, which calls `setup()` when
it is imported:

```ts
// src/theme/setup.ts
import { configure } from '@gild-ui/react/engine'
import { compiled } from '@gild-ui/next/runtime'
import { themes } from './themes'

export function setup(): void {
  configure({ serverTheme: themes.light, plugins: [compiled()] })
}

setup()
```

The base of each exported styled component of the app goes to a CSS file that Next.js links, and the
server leaves those rules out of the page; the classes and rules are the same, `next dev` is not
changed, and Gild UI's own components stay at run time. The App Router and Turbopack only; the
limits are on [the Next.js page](https://github.com/soroush-tech/gild-ui/blob/main/packages/react/docs/next.md#compile-styles-at-build-time).

## Theme cookies

The server cannot read `localStorage`, so it renders the default theme, and `ThemeScript` shows the
stored one before the first paint. A cookie tells the server the choice. Add `themeCookie()` of
`@gild-ui/next/cookie` to the plugins of `configure`, which keeps each choice of a switch in a cookie
too:

```ts
// src/theme/setup.ts
import { configure } from '@gild-ui/react/engine'
import { themeCookie } from '@gild-ui/next/cookie'
import { themes } from './themes'

export function setup(): void {
  configure({ serverTheme: themes.light, plugins: [themeCookie()] })
}

setup()
```

and write one `await readThemeChoices()` in the root layout, before `ThemeScript` and with
`StyleRegistry` in it; `themeAttributes` of `@gild-ui/react/ThemeScript`, called after it, gives `<html>`
the chosen theme and the choices the browser hydrates with:

```tsx
// src/app/layout.tsx
import '../theme/setup'
import { StyleRegistry } from '@gild-ui/next'
import { readThemeChoices } from '@gild-ui/next/cookie'
import { themeAttributes, ThemeScript } from '@gild-ui/react/ThemeScript'
import type { ReactNode } from 'react'
import { Providers } from '../theme/Providers'

export default async function RootLayout({ children }: { children: ReactNode }) {
  // `themeAttributes`, `ThemeScript` and `StyleRegistry` read what this call has read.
  await readThemeChoices()
  const options = { names: ['light', 'dark'], defaultTheme: 'light' }
  return (
    <html lang="en" {...themeAttributes(options)} suppressHydrationWarning>
      <head>
        <ThemeScript {...options} />
      </head>
      <body>
        <StyleRegistry>
          <Providers>{children}</Providers>
        </StyleRegistry>
      </body>
    </html>
  )
}
```

`StyleRegistry` gives the choices to every provider, on the server and in the hydration, so
`<ThemeProvider themes={themes} defaultTheme="light">` takes nothing for them, and `useSwitchTheme`
gives the chosen name from the first render. A layout that reads a cookie is rendered for each
request, and so is every route under it; with `cacheComponents` the layout also says
`export const instant = false`. A `StyleRegistry` in a layout above the one that reads gets nothing,
and in a client component, or before the call, `themeAttributes` and `ThemeScript` get no choices: the
default. Keep `suppressHydrationWarning` on `<html>`, since the script may correct its attribute.

## Exports

| Entry       | Name                   | What it is                                                                                                  |
| ----------- | ---------------------- | ----------------------------------------------------------------------------------------------------------- |
| `.`         | `StyleRegistry`        | The registry: a client component that wraps the page once, in the root layout                               |
| `.`         | `StyleRegistryProps`   | Its props: `children`, and `cache`, a cache other than the one of the engine                                |
| `.`         | `UmberCache`           | The type of that cache                                                                                      |
| `./config`  | `withGild(nextConfig)` | For `next.config.ts`: the config object or function of Next.js, returned as a config function that compiles |
| `./cookie`  | `themeCookie()`        | The plugin of `configure({ plugins })` that keeps each theme choice in a cookie the server reads            |
| `./cookie`  | `readThemeChoices()`   | In the root layout, a server component: reads the theme choices of the request; anywhere else it throws     |
| `./runtime` | `compiled()`           | The plugin of `configure({ plugins })` for an app built with `withGild`                                     |

They are UmberStyle's, re-exported from `@umber-style/next` and `@umber-style/turbopack-next`
(`withGild` is its `withUmber`, given `packages: ['@gild-ui/*']`), so an app never imports the engine.

## Release notes

What changed in each version is in [`release-notes/`](https://github.com/soroush-tech/gild-ui/tree/main/packages/next/release-notes), one file per version, which the package ships too:
`node_modules/@gild-ui/next/release-notes/`.

## License

[MIT](./LICENSE)
