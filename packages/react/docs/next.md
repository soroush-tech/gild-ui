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

## Compile styles at build time

Not yet. UmberStyle 0.25 writes the static CSS of styled components to files in `next build` with Turbopack (`withUmber` of its package for Next.js), but on 0.25 a build whose engine is configured by a library, as Gild UI's `configure` does, stops: the setup module "does not configure the default style". `transpilePackages` does not change it, and `withUmber` has no option for it on 0.25; UmberStyle 0.26 adds one (`withUmber(config, { packages })`, [umber-style#397](https://github.com/soroush-tech/umber-style/issues/397)), and `@gild-ui/next` takes it up then. Until then `@gild-ui/next` has no wrapper of `next.config` for it, and a Next.js app builds as before; the Vite compiler, [`@gild-ui/vite-react`](../../vite-react/README.md), is for apps built with Vite.
