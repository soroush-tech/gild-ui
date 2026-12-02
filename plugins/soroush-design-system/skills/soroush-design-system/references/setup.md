# New-app checklist

Reference wiring: a Next.js App Router app on React 19, with server components. The pages and the
root layout are server components; Gild UI's static components render on the server with
the app's theme, and its interactive components are client components that a server component can
import and render.

## 1. Install

```jsonc
// package.json
"dependencies": {
  "@gild-ui/core": "^0.1.0",
  "@gild-ui/react": "^0.1.0",
  "react": "^19.2.8",
  "react-dom": "^19.2.8"
}
```

The styling engine (UmberStyle, the `@umber-style/*` packages) comes in as a dependency
of Gild UI - don't add it directly, and don't import it: what an app needs of it comes from
`@gild-ui/react`. React 19.2 or later is required.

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

Write the call in a module of its own, next to the themes, and have every entry call it first:

```ts
// app/setup.ts
import { configure } from '@gild-ui/react/engine'
import { themes } from './theme'

export function setup(): void {
  configure({ serverTheme: themes.light })
}
```

One call configures the server components build, the server render of client components and the
browser: the options are kept once for the process, and the same call again does nothing. A Next.js
app calls `setup()` in three places. `instrumentation.ts` (next to `app`) runs it when the server
starts, `instrumentation-client.ts` runs it in the browser before the app hydrates, and the root
layout runs it too, because `next build` never calls `register()` while it prerenders:

```ts
// instrumentation.ts
import { setup } from './app/setup'

export function register(): void {
  setup()
}
```

```ts
// instrumentation-client.ts
import { setup } from './app/setup'

setup()
```

A component defines its styles when its module is imported and binds the engine at its first render,
so the order of the imports does not matter: the call only comes before the first render. See
[the engine entry](../engine.md) for every framework.

## 3. Layout and provider

Copy `providers.tsx` and `scheme.ts` to `app/`. `Providers` is a client component that imports the
themes (`components` can hold functions, and a function cannot cross from a server component to a
client one, so the browser's bundle takes the themes from the module). It configures nothing: `setup()`
does. It renders one `ThemeProvider` with the theme the visitor chose, kept in `localStorage`, and the
page's `Global` styles.

Then in `app/layout.tsx`, a server component. It calls `setup()` too (the build prerenders without
`register()`) and renders `Providers`. The server never knows the visitor's theme: it renders your
`serverTheme`, and `Providers` corrects it in the browser, once, right after hydration. Server
components need no provider: they read the `serverTheme`. A provider inside another one renders its
own theme at all times.

```tsx
import { StyleRegistry } from '@gild-ui/react/next'
import './nonce'
import Providers from './providers'
import { setup } from './setup'

// Every page of the build loads the layout, and the build never calls register().
setup()

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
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

**Light and dark.** The choice is client state: `app/scheme.ts` keeps it in `localStorage` and `useScheme()` reads it with `useSyncExternalStore`, with the default theme as the server snapshot, so the first render of the browser is the server's and the stored theme follows. A button calls `setScheme('dark')`. The first load of a visitor whose theme is not the default shows the default for a moment. The outermost `ThemeProvider` renders the `serverTheme` on the server and while it hydrates, then the theme it was given, and declares that theme on `:root`, so the page follows the switch. Keep raw tokens (breakpoints, sizes, typography, layout, transitions, `defaults`) the same in every theme: a server component is not corrected, and `defineThemes` warns in development when one differs. See [Theming](../theming.md).

**Server and client components.** Import every component from its subpath, in a server component
too. Each component's README says which it is. The static ones - `Typography`, `View`, `Flex`,
`Grid`, `Paper`, `Card`, `Skeleton`, `Icon`, `Link`, `Badge`, `AppBar`, `Quote`, the progress
indicators - are server components: they render on the server with the registered theme and send no
JavaScript of their own. The ones with state, effects, events or a family context - `Button`,
`Tabs`, `Menu`, `Table`, the form controls - are client components: their entry starts with
`'use client'`, so a server component renders them as it renders any client component, with props
that can cross (text, numbers, elements - not functions). A handler goes in a client component of
your own, as `Counter` does in `apps/next-fixture`.

**The style registry, and a strict style policy.** Add `StyleRegistry` from `@gild-ui/react/next`
once, in the root layout, as above. It collects the styles of each request - of the server components
and of the client components - and writes them with the HTML, in the head for the first piece of the
stream and before each later one, so a page is styled before any JavaScript runs. It needs Next.js
16.3 or later: `next` is an optional peer of `@gild-ui/react`, needed only by an app that imports this
entry.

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

Under this policy the page's `<style>` elements carry the nonce, and no style is blocked. Two notes: `next dev`
also needs `'unsafe-eval'` in `script-src` (the development server evaluates code; a production
build does not), and partial prerendering does not support a nonce policy, because a prerendered
shell cannot know the nonce of a later request.

This set-up is tested by `apps/next-fixture` on Next.js 16.4 with React 19.3, in a production
build, with JavaScript off (computed styles of the static and the client components, and the default
theme whatever cookie the request carries) and on (no console error, no hydration warning, a click, the switch, a stored dark theme after reload), and under the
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
