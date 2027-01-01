# Installation

## Start a new app

To start a new app on Gild UI - a Vike app, prerendered at build time, that then moves
between pages with no reload - in TypeScript or JavaScript:

```sh
npx @gild-ui/cli create my-app
```

It makes the app in a new folder, with the themes, the providers and a few pages, shows every file
first, and installs it with the package manager you ran it with. Add `--sample-data`, or answer
yes to its question, for two pages that show how data gets onto a page: a list of sample items,
and a page for each. Pick another framework at its question, or with `--framework`: Astro, React
Router, or Next.js (`--framework next`, the App Router with server components, and
[`@gild-ui/next`](/react/next/)). For a Vue app on [`@gild-ui/vue`](/vue/), pick Vue at its first
question, or add `--ui vue`: Vike + Vue (the default), Vue Router (`--framework vue-router`),
Astro + Vue (`--framework astro-vue`) or Nuxt (`--framework nuxt`, with
[`@gild-ui/nuxt`](/vue/nuxt/)). Its options are in the [command line](/cli/) docs. For an app
you already have, use `init`, below.

## Set it up with one command

In a client-rendered React app - built with Vite, webpack, Rspack, Parcel or Create React App,
in TypeScript or JavaScript - a Next.js app of the App Router, a Vike app, or a React Router app in
framework mode, one command sets Gild UI up:

```sh
npx @gild-ui/cli init
```

It shows every change before it makes one, and writes nothing until you say yes:

- `src/theme/themes` - a `light` and a `dark` theme, `createTheme(lightTheme, {})` and
  `createTheme(darkTheme, {})`, neutral until you set your brand in them, gathered by `defineThemes`, with the registration of the themes' types and the
  theme the app starts in as the default;
- `src/theme/Providers` - the `ThemeProvider` with the base page styles;
- your root - what it renders is wrapped in `<Providers>`;
- the install of `@gild-ui/react` and `@gild-ui/core`, with your own package manager.

It runs no git, never overwrites a file, and takes back
every change if a write fails. Run in a workspace's root, it sets up the one app in it. Add
`--dry-run` to see the changes and exit. In PowerShell, quote the package name, since `@` starts a
splat there: `npx '@gild-ui/cli' init`.

In a Next.js app it also calls `setup()` in `register()` of `instrumentation.ts`, imports the setup
module first in `instrumentation-client.ts` and the root layout, puts `ThemeScript` in the layout's head and `StyleRegistry` of
[`@gild-ui/next`](/react/next/) around what its body holds, and installs `@gild-ui/next` too; the
Pages Router alone is refused.

In a Vike app it writes `setup()` into `+onCreateGlobalContext`; with vike-react, it adds `+Wrapper`
(every page inside the style cache and `<Providers>`) and `+headHtmlEnd` (`ThemeScript` and the
styles the page used, at the end of its head) next to the `+config` that extends vike-react. Render
hooks of the app's own (`+onRenderHtml`, `+onRenderClient`) are never edited: it prints the lines to
add, as in [the server entry](/react/server/). In a React Router app in framework mode it edits the
root route, `app/root.tsx`: the setup module imported before its other imports, `ThemeScript` in its head and `<Providers>`
around what its body holds; React puts the styles in the head of the server HTML. It sets up Vike
0.4.229 or later, vike-react 0.6.11 or later and React Router 7 or later.

In a Vue app - one of vike-vue, one rendered in the browser with `createApp` (as create-vue writes
it), or an Astro app with `@astrojs/vue` - it installs `@gild-ui/vue` instead, and writes the theme,
`Providers.vue` and `src/theme/plugins` (the app's Vue plugins), with the styles of each page in its
server HTML through `extractPageStyles`. In a Nuxt app it installs `@gild-ui/nuxt` too, adds the module
to `nuxt.config`, which puts the styles of each page in its head, and wraps `app.vue` in `<Providers>`.

Every option, and what `init` checks first, are in the [command line](/cli/) docs.

## Add a library

Once an app is on Gild UI, `add` adds one of the libraries `create` offers, wired the way `create`
wires it - TanStack Query, SWR, msw, zustand, Jotai, Redux Toolkit, or React Hook Form + Zod; in a
Vue app, TanStack Query, msw, Pinia or VeeValidate, whose plugin goes in `src/theme/plugins`:

```sh
npx @gild-ui/cli add tanstack-query
```

It installs the library with your package manager, writes its file where you have none, and puts its
provider inside `Providers`; like `init`, it shows every change first and never overwrites a file.
The libraries, and what each adds, are in the [command line](/cli/) docs.

## Or set it up by hand

Install Gild UI and its peer dependencies:

```sh
npm i @gild-ui/react @gild-ui/core react react-dom
```

React 19.2 or later is required.

### Set up the ThemeProvider

Every component reads its colors, spacing, and typography from the theme. Wrap your app once:

```tsx
import { ThemeProvider } from '@gild-ui/react'
import { createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'

export const themes = defineThemes(
  {
    light: createTheme(lightTheme, {}),
    dark: createTheme(darkTheme, {}),
  },
  {}
)

// Needed once your themes add keys (a `brand` color, a size, component looks in `components`);
// a theme that only changes values needs none. `init` and `create` write it for you.
declare module '@gild-ui/core/theme' {
  interface Register {
    themes: typeof themes
  }
}

export function App() {
  return <ThemeProvider theme={themes.dark}>{/* your app */}</ThemeProvider>
}
```

The rule is in [when the themes need a registration](/react/theme/#when-the-themes-need-a-registration).

Then configure the engine once, in a module of its own, with the theme the app starts in. It is what
server components, and a component with no provider above it, read:

```ts
// setup.ts
import { configure } from '@gild-ui/react/engine'
import { themes } from './themes'

export function setup(): void {
  configure({ serverTheme: themes.dark })
}

setup()
```

The module calls `setup()` as it loads, so each entry of the app that runs first imports it before
any other import: `import './theme/setup'` at the top of `main.tsx` in a Vite app,
`instrumentation-client.ts` and the root layout in Next.js. The modules an entry imports run after
it, so one that styles as it loads (`StyleSheet.create` at its top) finds the engine configured.
`+onCreateGlobalContext` in Vike, an integration in Astro and `register()` of `instrumentation.ts`
in Next.js call `setup()`. [The engine](/react/engine/) lists them all. The same call again does
nothing. In a package whose `package.json` says `"sideEffects": false`, list the module there
(`"sideEffects": ["./src/theme/setup.ts"]`), or a bundler drops the import.

`lightTheme` and `darkTheme` are complete and neutral, so empty overrides are a valid start. Your
brand goes in them:

```ts
const primary = { main: '#0A7A5A', light: '#3D9B80', dark: '#075640', contrastText: '#FFFFFF' }
const brand = { main: '#5B4B8A', light: '#7E6FAA', dark: '#40346A', contrastText: '#FFFFFF' }

export const themes = defineThemes(
  {
    light: createTheme(lightTheme, { palette: { primary, brand } }),
    dark: createTheme(darkTheme, { palette: { primary, brand } }),
  },
  {}
)
```

`createTheme` merges deeply: `primary` is replaced, `brand` is added (`color="brand"` then type-checks),
and every other color stays the neutral theme's. A palette color is all four fields. `baseTheme` is the
structure of both themes with no color, for an app that sets every color itself; see
[Theming](/react/theme/#every-color-yours-in-full) for a complete one. The second argument of
`defineThemes` holds the looks of the components, the same in every theme.

## Fonts

The theme's default stacks reference Space Grotesk (body) and JetBrains Mono (code). Self-host
them with Fontsource, or swap the `fonts` scale to your own faces:

```sh
npm i @fontsource-variable/space-grotesk @fontsource-variable/jetbrains-mono
```

```ts
import '@fontsource-variable/space-grotesk/wght.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
```
