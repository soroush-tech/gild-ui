# The Next.js registry

`@gild-ui/next` holds `StyleRegistry`, the style registry of the Next.js App Router, for an app with server components. Add it once, around the page, in the root layout. It collects the styles of each request, of the server components and of the client components, and writes them with the HTML, with the nonce of the request when the app has a strict style policy.

## Add Gild UI to an existing app: `npx @gild-ui/cli init`

In the folder of a Next.js app of the App Router (an `app` folder, or `src/app`), one command sets
Gild UI up, and shows every change before it makes one:

```sh
npx @gild-ui/cli init
```

- It writes `src/theme/themes`, `src/theme/setup` and `src/theme/Providers` (`theme/` in an app with
  no `src`): the themes, the module that configures the engine once, and the providers, a client
  component.
- It calls `setup()` in `register()` of `instrumentation.ts` (the server), and imports the setup
  module first in `instrumentation-client.ts` (the browser) and the root layout, which `next build`
  loads while it prerenders without `register()`.
- In the root layout it puts `ThemeScript` in `<head>`, adds `suppressHydrationWarning` to `<html>`,
  and wraps what `<body>` holds in `<StyleRegistry><Providers>`.
- It installs `@gild-ui/react`, `@gild-ui/core` and `@gild-ui/next` with the app's package manager.

It leaves `next.config` alone (the published packages need no `transpilePackages`), adds no
Content-Security-Policy, and prints the lines to add for a layout it cannot edit safely. An app of the
Pages Router alone, or a Next.js below `^16.3.3`, is refused. Every option is in the
[command line](https://gild-ui.soroush.design/cli/) docs.

## Start a new one: `npx @gild-ui/cli create`, then Next.js

```sh
npx @gild-ui/cli create my-app --framework next
```

Or pick Next.js at its framework question. The app is the App Router in TypeScript or JavaScript:
its pages are server components prerendered at build time with their styles, its root layout renders
`ThemeScript` and `StyleRegistry`, a light and dark switch (`useSwitchTheme`) sits in its header, and
`--sample-data` adds a list of items with a prerendered page for each.

## By hand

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

## Theme cookies

The server cannot read `localStorage`, so it renders the default theme, and `ThemeScript` shows the stored one before the first paint. A cookie tells the server the choice: `@gild-ui/next/cookie` has `themeCookie()`, the plugin of `configure` that keeps each choice of a switch in a cookie too, and `readThemeChoices()`, which the root layout awaits once to read the cookies of the request. `themeAttributes` of `@gild-ui/react/ThemeScript` puts the choice on `<html>`.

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

```tsx
// src/app/layout.tsx
import '../theme/setup'
import { StyleRegistry } from '@gild-ui/next'
import { readThemeChoices } from '@gild-ui/next/cookie'
import { themeAttributes, ThemeScript } from '@gild-ui/react/ThemeScript'
import { Providers } from '../theme/Providers'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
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

`StyleRegistry` gives the choices to every provider, on the server and in the hydration: `<ThemeProvider themes={themes} defaultTheme="light">` takes nothing for them, and `useSwitchTheme` gives the chosen name from the first render.

- A layout that reads a cookie is rendered for each request, and so is every route under it. With `cacheComponents` it also says `export const instant = false`.
- The `StyleRegistry` that gives the choices is in that layout or below it: one in a layout above renders before the call and gets nothing.
- `themeAttributes` gives `<html>` the chosen theme (else the default) and `data-umber-choices`, the choices the browser hydrates with. Like `ThemeScript`, it has the choices in a server component after the call; in a client component, or before it, it has none: the default, and a script that shows the stored choice as without cookies. Keep `suppressHydrationWarning` on `<html>`, also where `themeAttributes` gives no attribute: the script may change it before React reads the page.
- `readThemeChoices()` anywhere but a server component throws, and says so.

## Global styles

A `Global` of a client component always wins over a `Global` of a server component, whatever their selectors. The providers that `init` and `create` write are a client component whose `Global` draws the library's base styles (`globalStyles`), so a margin or a font that the app sets in a `Global` of a server component (a layout, a page) loses to that reset: with `h1: { marginBottom: 24 }` there, a heading keeps the reset's margin. Put the app's own `Global` in a client component, after the one of the providers, and it wins.

## Compile styles at build time

`next build` with Turbopack can write the static CSS of the app's own styled components to CSS files, so the browser does not work those rules out when the page starts. The build runs Vite, an optional peer of `@gild-ui/next` that the app adds (`npm i -D vite`); without it `next build` stops with an error that says so. Wrap the config of Next.js in `withGild` of `@gild-ui/next/config`:

```ts
// next.config.ts
import type { NextConfig } from 'next'
import { withGild } from '@gild-ui/next/config'

const nextConfig: NextConfig = {}

export default withGild(nextConfig)
```

and add `compiled()` of `@gild-ui/next/runtime` to the plugins of `configure`, in the setup module, which calls `setup()` when it is imported:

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

`withGild` takes the config object or function of Next.js and returns a config function; it is the engine's `withUmber`, told that the setup comes through Gild UI's packages. `next build` writes the base of each exported styled component of the app, the styles before the first one that reads a prop, to a CSS file that Next.js links, for server components and client components, and the server leaves those rules out of the style elements of the page. The classes and rules are the same as without it, and `next dev` is not changed. Gild UI's own components stay at run time.

- The App Router and Turbopack only: a build with webpack gets no CSS files.
- A component that is not exported, that is in a module that cannot run in Node, or that a page loads by `import()` or `next/dynamic` alone stays at run time.
- One module uses `compiled()`, and `configure` gets no `cache`, as with the [Vite compiler](../../vite-react/README.md#set-up).
- Under a strict style policy, `style-src` needs `'self'` next to the nonce, for the CSS files.
- `withUmber` writes its files into a folder `.umber` of the app, which holds a `.gitignore` of its own.
