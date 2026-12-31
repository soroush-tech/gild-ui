# The engine entry

`@gild-ui/react/engine` holds the primitives of the styling engine that an app uses to style the page itself. Most apps need only `Global` and `globalStyles`; the cache provider and the nonce source are for server rendering.

```ts
import { Global } from '@gild-ui/react'
import {
  asIs,
  configure,
  createCache,
  defineTheme,
  dir,
  globalStyles,
  keep,
  rtl,
  CacheProvider,
  getStyleCache,
  setNonceSource,
} from '@gild-ui/react/engine'
```

An app never imports the engine itself. It configures it, once, with `configure` (below), in its setup module, and what it needs from the engine is exported here and from the other entries of this package. The package configures nothing on its own: importing an entry has no side effect, so `package.json` says `"sideEffects": false`.

## `configure`

`configure({ serverTheme, cache?, plugins?, hasInputMemo?, hasStyleMemo?, hasServerStyleElements? })` sets the engine up. **The app calls it once for the whole program**, in a `setup` module of its own: one file next to its themes (`src/theme/setup.ts`) that imports them, exports a `setup()` function and calls it at its end, so that importing the module configures the engine. Every entry of the app that runs first imports it before any other import, or calls `setup()` in a hook that runs before the app renders (the table below). `init`, `create` and `migrate` write that module and the imports.

```ts
// src/theme/setup.ts
import { configure } from '@gild-ui/react/engine'
import { themes } from './themes'

export function setup(): void {
  configure({ serverTheme: themes.light })
}

setup()
```

```ts
// src/main.tsx: the setup module first, so it runs before every module imported below it
import './theme/setup'
import { createRoot } from 'react-dom/client'
import { App } from './App'
```

The options are kept in a registry on `globalThis`, shared by the client build, the server components build and every copy of the packages in the process, so **one call configures them all** (one process on a server, one page in the browser). A component defines its styles when its module is imported and binds nothing: the engine binds at the first render, the first read of the theme or the first `getEngine()`, so the order of the modules does not matter. The call comes before the first of those. A module that styles as it loads - an object sheet of `StyleSheet.create`, or `apply` of one, at its top - uses the engine as it is imported: it needs the setup module imported first in the entry, since a call of `setup()` below the imports runs after every module they import, and then throws.

- **The same call again does nothing**, so every entry may call `setup()`: the same options by value (the same cache, a theme of the same contents) are a no-op.
- **Other options** throw `configure was already called.` in production and in tests, and replace the first ones with a warning in development (a hot reload of the setup module applies). The first call after the engine was used with other options throws `configure must be called before the default style is used.`.
- **In tests**, the setup file of the test runner imports the setup module, before any test renders (or a test file imports it first); every test file that calls `setup()` again changes nothing.
- **A package that says `"sideEffects": false`** lets a bundler drop an import that only runs a module: list the setup module there (`"sideEffects": ["./src/theme/setup.ts"]`).

| Option                   | Is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `serverTheme`            | The theme of anything with no provider above it, on the server and in the browser: what a server component reads, what a client component with no provider reads, what `LayoutProvider` builds on, and what the outermost `ThemeProvider` renders on the server and while the browser hydrates. Required once the app registers its themes; `darkTheme` of `@gild-ui/core/theme` when left out (`lightTheme` is its light twin). Pass the same one on both sides.                                                                                                                                                                                                                                                                                                                                                                       |
| `cache`                  | The cache every rule is written to. The library's own when left out; with `compiled()` of [`@gild-ui/vite-react/runtime`](../../vite-react/README.md#compiled) in `plugins`, the engine makes the cache instead, with the key and options of the library's, and a cache of your own is not taken. `createCache`, exported here, makes one of your own - a shadow root or an iframe as its `container`, a `nonce` of its own - with every option of the engine's cache. Its key always starts with `gild`: none gives `gild`, `key: 'admin'` gives `gild-admin`, for a page that holds two caches. A cache whose key does not start with `gild` is refused. `getStyleCache()` returns the cache in use. The library's cache remembers the class of a style by its contents (`hasStyleMemo`, below).                                      |
| `plugins`                | What each declaration goes through before it is written, in order: `[rtl()]` writes both directions of every class (see [Right to left](#right-to-left)). None by default, and then the output is what it is without the option.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `hasInputMemo`           | Whether a styled component remembers the class its style functions gave for the props they read (by value) and the theme (by identity), and does not call them again for the same props: the engine's `hasInputMemo`. Off by default. A style function must then depend on its props and the theme alone; one that reads anything else (module state, `window`, the time) keeps an old class, so its component turns the memo off for itself, `styled(tag, { inputMemo: false })`. A prop that is an object, an array or a function makes the call unremembered, never stale. In development the memo never answers: it runs the functions and warns once when one gave another class for props it had seen. The same option on every platform (`@gild-ui/vue/engine`, `@gild-ui/react-native/engine`, `@gild-ui/react-hybrid/engine`). |
| `hasStyleMemo`           | Whether the cache that `configure` writes to remembers the class of a style by its contents, which changes no class, rule or order and skips compiling the same contents again: the engine's `hasStyleMemo`, which it sets on the cache (`setStyleMemo`). The library's cache has it on, and keeps it on when the option is left out; `false` turns it off. On a cache of your own it overrides what `createCache` was given (off unless `hasStyleMemo: true`). In development no memo is used. `@gild-ui/vue/engine` and the web of `@gild-ui/react-hybrid/engine` take it too; a phone has no style cache, and `@gild-ui/react-native/engine` and the phone of `@gild-ui/react-hybrid/engine` accept it and ignore it.                                                                                                                |
| `hasServerStyleElements` | Whether a server render with no `CacheProvider` above it writes a `<style href precedence>` element for the classes of each styled element and `ThemeProvider`, which React moves to the head. `true` by default, which is what streaming and server components need. Set it to `false` for a classic server render that puts the CSS of the page into the head itself (`renderToString`, then [`styleServer`](./server.md)): the HTML then carries no style element, and the page holds each rule once. In the browser nothing is written as an element, whatever it is.                                                                                                                                                                                                                                                               |

There is no `modes` or `rawKeys` option: what stays a real value instead of a CSS variable is written in the theme, under `$modes` (breakpoints, transitions, sizes, typography, layout, `components` and `defaults` are the library's own; an app marks its own parts with `asIs()`, `val()`, `fallback()` and `variable()` and `defineTheme`, all exported here). See [Theming](./theming.md#building-themes-with-createtheme).

**Where the setup module runs.** Each entry of the app that runs first imports it first, or calls `setup()` before anything renders:

| App                   | Where the setup module runs                                                                                                                                                                                                                                          |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js, App Router   | `instrumentation.ts` calls `setup()` in `register()` (the server, when it starts); `instrumentation-client.ts` (the browser, before hydration) **and the root layout** (`next build` never calls `register()` while it prerenders) import it before any other import |
| Vike                  | `+onCreateGlobalContext.ts`, with no `.server` or `.client` in its name, calls `setup()`: it runs once on the server (the development server, the prerender) and once in the browser                                                                                 |
| Vite and React Router | The first import of `src/main.tsx` (`import './theme/setup'`), and of the server entry (`entry-server.tsx`) when the app renders on a server; in framework mode, of the root route (`app/root.tsx`)                                                                  |
| Astro                 | An integration in `astro.config` that runs `setup()`: `injectScript('before-hydration', ...)` for the browser, before an island hydrates, and `injectScript('page-ssr', ...)` for the server render                                                                  |
| Tests                 | The first import of the setup file of the test runner, or of a test file                                                                                                                                                                                             |

```ts
// instrumentation.ts, at the root of a Next.js app (next to `app`)
import { setup } from './app/setup'

export function register(): void {
  setup()
}
```

```ts
// +onCreateGlobalContext.ts, in src/pages (Vike)
import { setup } from '../theme/setup'

export function onCreateGlobalContext(): void {
  setup()
}
```

```js
// astro.config.mjs: an integration that runs setup() in the browser and on the server
function setupEngine() {
  const run = "import { setup } from '/src/theme/setup.ts'; setup()"
  return {
    name: 'setup-engine',
    hooks: {
      'astro:config:setup': ({ injectScript }) => {
        injectScript('before-hydration', run)
        injectScript('page-ssr', run)
      },
    },
  }
}
```

In development, the first `ThemeProvider` that renders on an engine that `configure` never set up warns once: `[gild-ui] configure(...) was never called: call it once, in the setup module of your app, with your default theme (configure({ serverTheme: themes.light })).` The app then renders as an unconfigured engine does, with the engine's own defaults.

## Right to left

An app that has pages in a right-to-left language opts in once, in `setup()`, and the same components, with the same CSS, serve both directions:

```ts
// src/theme/setup.ts
import { configure, rtl } from '@gild-ui/react/engine'
import { themes } from './themes'

export function setup(): void {
  configure({ serverTheme: themes.light, plugins: [rtl()] })
}
```

- **Every class holds both directions.** A declaration that has a side (`margin-left`, `padding-right`, `left`, `border-right`, a corner radius, `float`, `text-align: left`, the `x` of a shadow, `translateX()`, `background-position`) is written as it is under `:dir(ltr)` and for the other side under `:dir(rtl)`, in the one class. A declaration without a side stays in the class. Logical properties (`margin-inline-start`, `inset-inline-end`) and vertical values are left as they are. The style props of `@soroush.tech/styled-system` (`ml`, `pr`, `textAlign`) are flipped the same way.
- **The direction is the `dir` attribute.** The app writes `dir` (and `lang`) on `<html>`, and the browser picks by the nearest element that has one: in the root layout of Next.js (`<html lang="ar" dir="rtl">`, per request, from the request's path, header or a search parameter), in the template of Vike, or `document.documentElement.dir = 'rtl'` when the user changes language. That is an attribute change: no render, no new class, and the server render and the hydration are the same for both directions.
- **An area of the other direction** (a canvas, a map, a code sample) sits in `Direction`, from `@gild-ui/react/Direction`: a `div` with the `dir` attribute whose class has `display: contents`, so it takes no space. It has no context, so it works in server components, and an app may wrap itself in one instead of writing `dir` on `<html>`.
- **`dir({ ltr, rtl })`** gives a property a value of its own for each direction, written as it is given and never flipped; a side left out writes nothing for that direction. It is for a value that the plugin cannot know, and it works with the plugin and without it: with none, each side is written under its `:dir()` (with the same fallback for a browser without `:dir()`), and two equal sides are one plain declaration.
- **`keep(value)`** is a value that is never flipped: one plain declaration, written as it is given in both directions, with the plugin and without it.
- **A browser without `:dir()`** drops the rules of the directions, and `@supports not selector(:dir(ltr))` gives it the left-to-right declarations: an app that is not mirrored there, never a broken one.
- **What a component of the library does.** Layout mirrors on its own: the padding of a button, the side of a drawer or a snackbar, a slider, a switch, the corners of a button group. The glyphs that point along a row (the chevrons of pagination, a breadcrumb, a submenu, the buttons of a tab list and of a transfer list) turn around. What is placed from a measurement (a menu, a popover, a tooltip) is placed in pixels and keeps the page's coordinates: its base insets (`left: 0` on the fixed surface) are written with `keep()`, so the plugin never adds a `right` beside the `left` the placement writes, and a tooltip's arrow keeps its `left` and `right` too. The `left` and `right` of a `Popover`'s origins are its start and end sides, so right to left it is placed as the mirror of left to right. The indicator of a tab is placed with `inset-inline-start`, from the start of its list, so it stays under its tab when the direction changes. The sideways thumb of a `ScrollArea` counts from the inline start with `inset-inline-start`, so it starts on the right in a right-to-left page, with or without the plugin. What has a side the plugin cannot know (the pull of a badge, the centring of the labels of a slider, the turn of a glyph) is written with `dir()`, so it is right in both directions with the plugin and without it, and no component writes a rule under `[dir]` of its own.
- **Options.** `rtl(options)` turns each kind off (`margin`, `padding`, `inset`, `border`, `borderRadius`, `float`, `textAlign`, `direction`, `boxShadow`, `textShadow`, `translateX`, `backgroundPosition`, `cursor`) or `urls` on (`chevron-left.svg` is `chevron-right.svg`).
- **Limits.** A value held in a theme token is not seen (the plugin is given `var(--shadow)`): use `dir()`. A declaration with a side has the specificity of two classes under `:dir()`. The `background` shorthand, `rotate()`, `skewX()` and `scroll-margin-*` are not flipped. The `name`s of the plugins are part of the stamp of the cache, so a browser with other plugins than the server throws an error that names them.

On React Native the same `rtl()` is given to `configure` of `@gild-ui/react-native/engine`, and `Direction` of `@gild-ui/react-native/Direction` sets the `direction` of a subtree (see its README). The types `CachePlugin` and `ThemeRefs` are exported here too.

## `Global` and `globalStyles`

`Global` applies app-wide CSS. Render it inside `ThemeProvider`, so what it reads resolves against the active theme. A function in `styles` is given `StyleTheme` (from `@gild-ui/react`), as every style function is: each token is the CSS variable that holds it, and `sizes`, `typography`, `layout`, `transitions`, `breakpoints`, `components` and `defaults` are their real values.

`globalStyles(theme)` is the base reset the library owns: box-sizing, margin and table resets, the page's font on `html` from `theme.fonts.body` (which the components inherit), and theme-driven body colors. Compose it into your own styles; webfont loading and everything else app-specific stay yours. A font of your own on `body`, or on `html` in a `Global` after it, wins.

```tsx
import { ThemeProvider } from '@gild-ui/react'
import { Global } from '@gild-ui/react'
import { globalStyles } from '@gild-ui/react/engine'

;<ThemeProvider theme={theme}>
  <Global styles={globalStyles} />
  <App />
</ThemeProvider>
```

## `CacheProvider` and `getStyleCache`

For server rendering and critical-CSS extraction. `getStyleCache()` returns the cache the engine writes to, when it is called: the cache `configure` gave the engine (the library's own, its default `cache`, or a cache of your own), or the one the engine made for `compiled()`. Before `configure` it returns the library's own cache, and calling it does not start the engine, so `configure` may still come after. `CacheProvider` makes a cache the one the components write to, and without a `value` it gives the cache of the configured engine. Render the page under `<CacheProvider value={getStyleCache()}>` (or `<CacheProvider>`) and extract the styles it used with `styleServer` from [`@gild-ui/react/server`](./server.md), which reads the same cache. The provider, the extraction and the engine's styles share one cache, so a page holds each rule once. Without the provider, extraction finds nothing and every styled element sends its own `<style>` element instead.

An app that passes its own `cache` to `configure` renders under `<CacheProvider>` with no `value`, or with `getStyleCache()`, which is that cache. With `compiled()` of the [compiler](../../vite-react/README.md) (`@gild-ui/vite-react`) in its plugins the engine makes its cache, and `getStyleCache()` returns it once `setup()` has run, so call it where the cache is used (in the render of the page), not once into a variable of a module that runs first. Its type is the engine's `Cache`. An app that does not render on the server does not use these.

`styleCache`, the export these replace, is deprecated, and removed in Gild UI 0.6: a live binding that a module copying it before `configure` keeps the first cache of. `npx @gild-ui/cli migrate` rewrites it to `getStyleCache()`.

The prefix of everything Gild UI writes is `gild`, in every app: classes `gild-<hash>`, the theme's variables `--gild-<scale>-<key>`, and `<style data-style="gild">`. It is not an option: a cache of your own adds its key after it (`gild-admin-<hash>`), so a test or a stylesheet that reads these names can rely on the `gild` in front.

## `setNonceSource`

For a strict style policy (`style-src 'nonce-...'` with no `'unsafe-inline'`) on a server that makes a nonce for each request. `setNonceSource(read)` tells the engine where the nonce of the current request is: `read` returns the nonce, or a promise of it, or `undefined`. Call it once, at module level, before the first render.

```ts
import { setNonceSource } from '@gild-ui/react/engine'
import { headers } from 'next/headers'

setNonceSource(async () => (await headers()).get('x-nonce') ?? undefined)
```

The App Router recipe, with the middleware that makes the nonce, is in the setup guide of the package (`docs/consumer/setup.md`): it pairs this with `StyleRegistry` from [`@gild-ui/next`](./next.md).
