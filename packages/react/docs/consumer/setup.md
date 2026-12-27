# New-app checklist

Reference wiring: a Next.js App Router app on React 19, with server components. The pages and the
root layout are server components; Gild UI's static components render on the server with
the app's theme, and its interactive components are client components that a server component can
import and render.

## 1. Install

```jsonc
// package.json
"dependencies": {
  "@gild-ui/core": "^0.4.0",
  "@gild-ui/next": "^0.4.0",
  "@gild-ui/react": "^0.4.0",
  "react": "^19.2.8",
  "react-dom": "^19.2.8"
}
```

The styling engine (UmberStyle, the `@umber-style/*` packages) comes in as a dependency
of Gild UI - don't add it directly, and don't import it: what an app needs of it comes from
`@gild-ui/react`, and the registry of the App Router from `@gild-ui/next`. The packages of Gild UI
share one version. React 19.2 or later is required.

## 2. Theme

Copy `theme.ts` to the app root so it imports as `@/theme`.
It exports `light` and `dark`. The color ramps at the top (`carbonBlack`,
`cyberCyan`, `kineticGreen`, `forestGreen`, `solarAmber`, `neonRed`, `softGreen`,
`deepCrimson`, `lightSurface`, `kineticSurface`, `blackAlpha`) are the brand: every
app that copies them shares one color set. Change which ramp fills a palette slot if
the app needs to, never the ramp values.

The theme module only defines the themes. A `configure({ serverTheme: themes.light })` call, once for
the whole program, is what makes server components themed. A server component has no provider above
it to read, so `useTheme()` and every component's styles read one theme, the `serverTheme` you give
`configure`: its `components` (the looks of the components) and its `defaults` are real values there,
and its tokens are CSS variables, so which theme the page is in (light or dark) decides their colors.
Name the theme the app starts in. An app that never calls `configure` renders with the library's
built-in theme, which lacks the app's own keys, and warns once in development.

Write the call in a module of its own, next to the themes, which calls it as it loads, and have
every entry import it first:

```ts
// app/setup.ts
import { configure } from '@gild-ui/react/engine'
import { themes } from './theme'

export function setup(): void {
  configure({ serverTheme: themes.light })
}

setup()
```

One call configures the server components build, the server render of client components and the
browser: the options are kept once for the process, and the same call again does nothing. A Next.js
app runs it in three places. `instrumentation.ts` (next to `app`) calls `setup()` when the server
starts, `instrumentation-client.ts` imports the module in the browser before the app hydrates, and
the root layout imports it too, before any other import, because `next build` never calls
`register()` while it prerenders:

```ts
// instrumentation.ts
import { setup } from './app/setup'

export function register(): void {
  setup()
}
```

```ts
// instrumentation-client.ts
import './app/setup'
```

A component defines its styles when its module is imported and binds the engine at its first render.
A module that styles as it loads (an object sheet of `StyleSheet.create` at its top) binds it as it
is imported, so the setup module comes first in each entry: the modules imported below it run after
it. See
[the engine entry](../engine.md) for every framework.

## 3. Layout and provider

Copy `providers.tsx` to `app/`. `Providers` is a client component that imports the themes
(`components` can hold functions, and a function cannot cross from a server component to a client one,
so the browser's bundle takes the themes from the module). It configures nothing: `setup()` does. It
renders one `ThemeProvider` with every theme of the app and the page's `Global` styles.

Then in `app/layout.tsx`, a server component. It imports the setup module first too (the build
prerenders without `register()`), renders `ThemeScript` in the head and `Providers` in the body. The server never knows
the visitor's theme: it renders your `serverTheme`, with every theme in its CSS, and `ThemeScript`
puts the stored choice on `<html>` before the first paint, so nothing is corrected after hydration.
Server components need no provider: they read the `serverTheme`, and their colours are CSS variables,
which follow the page's theme. A provider inside another one renders its own theme at all times.

```tsx
// Every page of the build loads the layout, and the build never calls register(): the setup module
// first, before any module that styles.
import './setup'
import { StyleRegistry } from '@gild-ui/next'
import { ThemeScript } from '@gild-ui/react/ThemeScript'
import { headers } from 'next/headers'
import './nonce'
import Providers from './providers'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript names={['light', 'dark']} defaultTheme="light" nonce={nonce} />
      </head>
      <body>
        <StyleRegistry>
          <Providers>
            <TopBar />
            {children}
          </Providers>
        </StyleRegistry>
      </body>
    </html>
  )
}
```

`StyleRegistry` wraps everything, once (see the next section), and `Global` in `Providers` is the reset:
`border-box` everywhere, zero body margin, `fonts.body` and the page's `background.primary` and
`text.initial` on `<body>`. Route groups then supply their own inner layout (rail + `Main`).

**Light and dark.** The switch is a client component: `const [name, setTheme] = useSwitchTheme()` from `@gild-ui/react/useSwitchTheme`, and a button calls `setTheme(name === 'dark' ? 'light' : 'dark')`. The choice is kept in `localStorage`; `ThemeScript` reads it before the first paint, so a visitor whose theme is not the default never sees the default, and `<html>` carries `suppressHydrationWarning` for the attribute the script adds. `name` is `undefined` on the server and while the page hydrates, then the stored name. A switch changes CSS variables only: no styled component renders again, the server components included. Keep raw tokens (breakpoints, sizes, typography, layout, transitions, `defaults`) the same in every theme: no variable carries them, and `defineThemes` warns in development when one differs. See [Several themes and a switch](../theming.md#several-themes-and-a-switch).

**Server and client components.** Import every component from its subpath, in a server component
too. Each component's README says which it is. The static ones - `Typography`, `View`, `Flex`,
`Grid`, `Paper`, `Card`, `Skeleton`, `Icon`, `Link`, `Badge`, `AppBar`, `Quote`, the progress
indicators - are server components: they render on the server with the registered theme and send no
JavaScript of their own. The ones with state, effects, events or a family context - `Button`,
`Tabs`, `Menu`, `Table`, the form controls - are client components: their entry starts with
`'use client'`, so a server component renders them as it renders any client component, with props
that can cross (text, numbers, elements - not functions). A handler goes in a client component of
your own, as `Counter` does in `apps/next-fixture`.

**The style registry, and a strict style policy.** Add `StyleRegistry` from `@gild-ui/next`
(`npm i @gild-ui/next`, at the version of `@gild-ui/react`) once, in the root layout, as above. It
collects the styles of each request - of the server components and of the client components - and
writes them with the HTML, in the head for the first piece of the stream and before each later one, so
a page is styled before any JavaScript runs. It needs Next.js 16.3 or later: `next` is a peer of
`@gild-ui/next`, and `@gild-ui/react` does not depend on it.

A policy whose `style-src` has a nonce and no `'unsafe-inline'` works with it, in three small files.
The nonce module tells the engine where the nonce of the request is, once, at module level, and the
layout imports it (the `import './nonce'` above):

```ts
// app/nonce.ts
import { setNonceSource } from '@gild-ui/react/engine'
import { headers } from 'next/headers'

// Where the nonce of a request comes from: the `x-nonce` header that proxy.ts sets.
setNonceSource(async () => (await headers()).get('x-nonce') ?? undefined)
```

`proxy.ts` makes a new nonce for each request, puts it in the policy of the response, and passes it
on in the request headers, which the render reads:

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const policy = `style-src 'nonce-${nonce}'; script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('content-security-policy', policy)
  const response = NextResponse.next({ request: { headers: requestHeaders } })
  response.headers.set('content-security-policy', policy)
  return response
}

export const config = {
  matcher: [{ source: '/((?!_next/static|_next/image|favicon.ico).*)' }],
}
```

Under this policy the page's `<style>` elements carry the nonce, and no style is blocked. Three notes: `next dev`
also needs `'unsafe-eval'` in `script-src` (the development server evaluates code; a production
build does not); under `next dev` a page with this policy is never console-clean, because Next.js's
development overlay writes its own styles with no nonce and the browser reports each one it refuses
(a production build has no overlay); and partial prerendering does not support a nonce policy,
because a prerendered shell cannot know the nonce of a later request.

This set-up is tested by `apps/next-fixture` on Next.js 16.4 with React 19.3, in a production
build, with JavaScript off (computed styles of the static and the client components, and the default
theme whatever cookie the request carries) and on (no console error, no hydration warning, a click, the switch, a stored dark theme painted before the scripts of the bundle run), and under the
strict policy above (no console error, no blocked style, a new nonce on every request).

### Right to left

An app with pages in a right-to-left language adds one option to the same call, `plugins: [rtl()]`
(`rtl` is exported by `@gild-ui/react/engine`), and writes `dir` on `<html>` for each page
(`<html lang="ar" dir="rtl">`). Every class then holds both directions, so the one server sends the same CSS for a
page in either direction. `Direction` (`@gild-ui/react/Direction`) keeps an area in its own direction. See
[the engine entry](../engine.md#right-to-left).

## 4. Fonts

`theme.fonts` names _Space Grotesk_ and _JetBrains Mono_, but the package does not
load them. An app that never loads them renders in the system sans and mono fonts.
To get the intended look, load them once in the root layout -
`@fontsource-variable/space-grotesk` + `@fontsource-variable/jetbrains-mono`, or
`next/font`. Leaving the system fonts is also a valid choice; just make it deliberately.

## 5. Layout scaffold

```
components/
  chrome/constants.ts   TOPBAR_HEIGHT = "3.5rem"
  chrome/TopBar.tsx     sticky AppBar, brand wordmark, breadcrumb, session cluster
  chrome/Main.tsx       1600px column, 20→40px gutters
  chrome/<Rail>.tsx     optional icon rail, bottom bar on mobile
  ui.tsx                NavLink, TokenCode, StatusBadge + STATUS_TONE map
  PageCard.tsx  PageHeader.tsx  SectionLabel.tsx  Pill.tsx
  StatStrip.tsx  TabNav.tsx  SettingCard.tsx  SearchInput.tsx  Skeletons.tsx
```

Sources in `layout-kit.md`.

## 6. tsconfig

`@/*` path alias to the app root - every import above assumes it.

## 7. Verify

`pnpm typecheck` (`tsc --noEmit`) catches the common mistakes: a `tone` string that
isn't a `PaletteColor`, a `theme.text.*` key that doesn't exist, a missing
`shouldForwardProp`. The theme is fully typed - lean on it instead of eyeballing.
