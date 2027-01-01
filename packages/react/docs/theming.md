# Theming

The theme belongs to you - the package ships defaults, every part is replaceable, and the type system widens with your extensions. This guide covers the full ladder, from using the built-ins to owning every token.

`ThemeProvider`, the hooks that read the theme and the configured styling live in `@gild-ui/react`, which an app can also use for its own components, built on the tokens with `styled`. The tokens, the three shipped themes (`lightTheme`, `darkTheme` and `baseTheme`), `createTheme` and the `Theme` type are `@gild-ui/core`'s, imported from `@gild-ui/core/theme`; each component adds the typing of its own slots to `theme.components`.

## The ladder

1. **Use the default** - `<ThemeProvider>` with no props renders the built-in `darkTheme`; `lightTheme` is its light twin.
2. **Override values** - build your theme with `createTheme(base, overrides)` (tokens only), collect your themes with `defineThemes` and pass one via `theme`.
3. **Repoint component defaults** - `theme.defaults` / the provider's `defaults` prop change what components fall back to.
4. **Extend the type system** - a key or a scale your themes add is typed by the one registration of your themes.
5. **Customize single components** - `theme.components` (see [customization.md](./customization.md)).

## When the themes need a registration

The registration is one declaration next to your themes, the same for `@gild-ui/react`, `@gild-ui/vue` and `@gild-ui/react-native` (it is on `@gild-ui/core/theme`):

```ts
declare module '@gild-ui/core/theme' {
  interface Register {
    themes: typeof themes
  }
}
```

| Your themes                                                                                        | The registration |
| -------------------------------------------------------------------------------------------------- | ---------------- |
| Add keys: a palette color (`brand`), a size, a typography variant, component looks in `components` | Needed           |
| Only change values: `palette.primary`, `radii.md`                                                  | Not needed       |

Without it, a theme that adds keys is rejected by `ThemeProvider` (`Your themes add keys the built-in theme does not have. Register them once: ...`), `color="brand"` is a type error, and `useTheme().palette.brand` does not exist. One declaration covers every key the app adds. The command line's `init`, `create` and `migrate` write it for the app. The details are in [Defining and registering your themes](#defining-and-registering-your-themes).

---

## One theme, yours

`ThemeProvider` provides one theme (`theme`), or all of your themes and a switch between them (`themes`, see [Several themes and a switch](#several-themes-and-a-switch)). The package ships three, from `@gild-ui/core/theme`:

- **`lightTheme` and `darkTheme`** - complete and neutral: grey `default`, `primary` and `secondary`, and status colors (`success`, `error`, `info`, `warning`) that keep their hues, since grey cannot say a status. Every text pair holds 4.5:1, and the focus line, a checked control (its palette color's `main`, a Switch's `light` thumb on its `dark` track) and an unchecked one (`control.track`, with a Switch's thumb on it) 3:1, which a test holds for both. An app that sets no colors looks unbranded.
- **`baseTheme`** - the structure of every theme with no color: space, sizes, breakpoints, layout, typography, fonts, radii, border widths, transitions, the stacking order and `defaults`, what an app rarely changes. `lightTheme` and `darkTheme` are `baseTheme` with their colors.

There are two ways to build your themes (2026-12-06: the structure an app rarely changes is kept apart from the colors it always sets):

- **Your brand on a neutral theme.** `createTheme(lightTheme, ...)` and `createTheme(darkTheme, ...)` take any part: set what is yours (`palette.primary`, ...), and the rest stays neutral.
- **Every color yours.** `createTheme(baseTheme, ...)` asks for every color group in full: `colorScheme`, `palette` with each of its colors, `background`, `text`, `border`, `skeleton`, `control`, `shadow`, `shadows`, `logoFilter` and `portraitBlend`. A group left out is a type error that names it: `Property 'text' is missing in type '{ ... }' but required in type '{ ... }'`.

```tsx
import { ThemeProvider } from '@gild-ui/react'
import { createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'

const brand = { main: '#0a7a5a', light: '#3d9b80', dark: '#075640', contrastText: '#ffffff' }
const light = createTheme(lightTheme, { palette: { primary: brand } })
const dark = createTheme(darkTheme, { palette: { primary: brand } })
export const themes = defineThemes({ light, dark }, {})

<ThemeProvider themes={themes} defaultTheme="system">{app}</ThemeProvider>
```

### A color of your own

A palette color your themes add is a whole one - `main`, `light` (a hovered row), `dark` (a hovered button) and `contrastText` (the text on all three) - since components read all four. `{ brand: { main } }` alone is a type error: `missing the following properties: light, dark, contrastText`.

```ts
const brand = { main: '#0055FF', light: '#3377FF', dark: '#003399', contrastText: '#FFFFFF' }
export const light = createTheme(lightTheme, { palette: { brand } }) // default, primary, ... stay
```

Once the themes are registered, `color="brand"` type-checks on every component. A built-in color takes part of its fields (`{ primary: { main } }`), but the others stay the neutral theme's grey - a blue button with a grey hover - so set all four for a brand color.

### Every color yours, in full

A theme on `baseTheme` sets each color group. This one compiles as it is:

```ts
import { baseTheme, createTheme } from '@gild-ui/core/theme'
import { alpha, generateBoxShadow } from '@gild-ui/core/utils'

// main, light (a hovered row), dark (a hovered button) and the text on all three
const color = (main: string, light: string, dark: string, contrastText: string) => ({
  main,
  light,
  dark,
  contrastText,
})
const shadow = { color: '#000000', opacity: 0.2 }

export const brandLight = createTheme(baseTheme, {
  name: 'brand-light',
  colorScheme: 'light',
  palette: {
    default: color('#545454', '#6D6D6D', '#242424', '#F2F2F2'),
    primary: color('#0A7A5A', '#3D9B80', '#075640', '#FFFFFF'),
    secondary: color('#5B4B8A', '#7E6FAA', '#40346A', '#FFFFFF'),
    success: color('#2E7D32', '#4CAF50', '#1B5E20', '#FFFFFF'),
    error: color('#C62828', '#E57373', '#8E0000', '#FFFFFF'),
    info: color('#01579B', '#4FC3F7', '#002F6C', '#FFFFFF'),
    warning: color('#A84300', '#FFB74D', '#7A2E00', '#FFFFFF'),
  },
  background: {
    backdrop: '#00000080',
    appBar: '#FFFFFFB3',
    glass: '#FFFFFF4D',
    modal: '#FFFFFF',
    default: '#EEEEEE',
    primary: '#FAFAFA',
    secondary: '#F5F5F5',
    paper: '#FFFFFF',
    terminal: '#FFFFFF',
    grid: alpha('#000000', 0.06),
    transparent: '#FFFFFF00',
    scrollbar: '#4C4C4C80',
    scrollbarTrack: '#C7C7C780',
  },
  text: {
    inherit: 'inherit',
    initial: '#000000',
    primary: '#1A1A1A',
    secondary: '#616161',
    disabled: '#9E9E9E',
    error: '#C62828',
    success: '#2B6E2F',
    info: '#01579B',
    warning: '#A84300',
  },
  border: {
    default: '#E0E0E0',
    light: alpha('#000000', 0.12),
    primary: '#0A7A5A',
    dark: '#9E9E9E',
  },
  skeleton: { base: alpha('#1A1A1A', 0.11), highlight: alpha('#FFFFFF', 0.65) },
  control: { track: '#707070', thumb: '#CECECE', paper: '#FFFFFF' },
  shadow,
  shadows: Array.from({ length: 25 }, (_, elevation) =>
    generateBoxShadow(elevation, alpha(shadow.color, shadow.opacity))
  ),
  logoFilter: 'none',
  portraitBlend: 'normal',
})
```

`control` is what the controls share: `track` the track of a Switch that is off, the line of an unchecked Checkbox and Radio and the unfilled part of a RangeInput, a LinearProgress and a CircularProgress (3:1 on every surface), `thumb` the thumb of a Switch that is off (3:1 on the paper, or on its track), and `paper` the background of every form input - TextInput, NumberInput, Select, NativeSelect, Autocomplete - unless the input is given a `bg` or the theme a `defaults.inputBg` (`lightTheme` and `darkTheme` take their `background.paper`; the input's text, border and focus ring read on it). `skeleton.base` is the fill of a `Skeleton` and `skeleton.highlight` the band of its wave: give `base` a neutral colour that shows on the theme's surfaces, not the colour of the text, so a brand colour of the text does not tint the placeholders (`lightTheme` and `darkTheme` take `alpha('#1A1A1A', 0.11)` and `alpha('#F2F2F2', 0.11)`). `shadows` is one shadow for each elevation, 0 to 24. `logoFilter` and `portraitBlend` are a CSS `filter` and `mix-blend-mode` for pictures on the theme's surfaces; `none` and `normal` leave them as they are.

### A theme with a color missing

TypeScript names a missing color. A theme it does not see - plain JavaScript, a cast, a theme read from JSON - renders anyway, but each component writes its color as a CSS variable, so a missing one is a declaration the browser drops: no fill, no hover, and no error. In development every `ThemeProvider` warns once for such a theme: `[gild-ui] The theme "brand" has no palette.primary: components that use it show no colour there.` A production build has no check.

## Building themes with `createTheme`

`createTheme(base, overrides)` deep-merges sparse patches onto a base theme:

```ts
import { createTheme, darkTheme, px } from '@gild-ui/core/theme'

export const brandDark = createTheme(darkTheme, {
  palette: { primary: { main: '#00ff88' } }, // light, dark and contrastText stay the theme's own
  radii: { md: px(10) },
  shadows: ['none'], // arrays replace wholesale, never merge
})
```

Merge rules: plain objects recurse; arrays (`shadows`, `fontSizes`) and functions replace wholesale; `undefined` values are ignored - keys are added or replaced, never removed. Neither argument is mutated.

### Lengths: `px()` and `rem()`

A theme writes its lengths with `px()` and `rem()` of `@gild-ui/core/theme`: `px(10)` is `'10px'`
and `rem(1.25)` is `'1.25rem'`, the same text on the web as a length written by hand, and a phone's
binding reads each as a number wherever it sits (`10`, and `20` at 16 points to the rem). Several
values make a list: `fontSizes: px(12, 14, 16, 20, 24, 32, 48)`. The built-in themes write theirs this
way - space, radii, border widths, font sizes, icon and avatar sizes, breakpoints, the widths of the
layout and `blur` - so the engine is given no list of keys to tell a length from a number.

```ts
import { createTheme, lightTheme, px, rem } from '@gild-ui/core/theme'

export const roomy = createTheme(lightTheme, {
  space: { ...lightTheme.space, 10: px(96) },
  icon: { lg: rem(1.75) },
  breakpoints: { md: px(900) },
})
```

Letter spacings stay in `em` (`'0.05em'`), a share of the text's own size, which only the web has:
a phone reads them as points, 16 to the em. A bare number under `space`, `radii`, `borderWidths` or
`fontSizes` still gets px on the web, and the engine warns about it in development: write it with
`px()`. `migrate` rewrites the lengths of an app's own themes (see
[From Gild UI 0.2 to 0.3](https://github.com/soroush-tech/gild-ui/blob/main/packages/cli/docs/command-line.md#from-gild-ui-02-to-03)).

## Component defaults (`theme.defaults`)

Components carry visible literal fallbacks (`size = 'md'`, `variant = 'outside'`, ...) resolved through `themeDefault(theme, key, fallback)`. The optional `theme.defaults` map overrides any of them globally - essential when your theme uses entirely different size or palette keys:

```tsx
<ThemeProvider defaults={{ size: 'compact', color: 'brand', switchVariant: 'inside' }}>
```

Two `defaults` objects with the same contents give the same theme, so an inline literal costs nothing per render: the provider derives one theme for each theme and `defaults` contents, and the engine declares its tokens once.

The full key table lives in the [README's Theming section](../README.md#component-defaults). The built-in themes carry one default, `borderRadius: 'md'`, the radius of a rounded `Button`, `Chip`, `ButtonGroup` and `PaginationItem` (2026-12-06: the default radius is `md`); the other literals apply until you say otherwise. For _per-component_ defaults (only Buttons compact), use `theme.components.X.defaultProps` instead ([customization.md](./customization.md)).

## Defining and registering your themes

`defineThemes(themes, components)` collects the themes of an app, one or many, and gives every one the same `components` (see [customization.md](./customization.md)). It returns new objects and changes none of its arguments. Register the result once, and every component, hook and `styled` callback knows what your themes add:

```ts
import { createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'
import type { ThemeComponents } from '@gild-ui/react'

const light = createTheme(lightTheme, {
  palette: { brand: { main: '#0a7a5a', light: '#3d9b80', dark: '#075640', contrastText: '#fff' } },
})
const dark = createTheme(darkTheme, {
  palette: {
    brand: { main: '#3ddc97', light: '#7ae8b9', dark: '#1fa86f', contrastText: '#06231a' },
  },
})

export const themes = defineThemes({ light, dark }, {
  Tabs: { variants: [{ props: { variant: 'pill' }, style: { borderRadius: 999 } }] },
} satisfies ThemeComponents)

declare module '@gild-ui/core/theme' {
  interface Register {
    themes: typeof themes
  }
}
```

Now `<Button color="brand">` and `<Tabs variant="pill">` typecheck, `<Button color="brnad">` does not, and `useTheme()` carries your custom tokens. Every key the themes add - a color, a size, a radius, a spacing key, a background, a text or border color, a typography variant, a breakpoint - and every component look is read from the themes, so adding one is an edit of a theme, not of a declaration. `<ThemeProvider theme={themes.dark}>` takes any registered theme, and a theme object with a key the registered themes do not have is an error.

**Forgetting the registration.** Without the `declare module` block, the types know only the built-in theme. `ThemeProvider` then takes `lightTheme`, `darkTheme` and any theme that changes their values (`createTheme(darkTheme, { palette: { primary: { main: '#0a7' } } })`), and rejects a theme that adds a key the built-in theme lacks - a palette color, a key of a scale (`sizes.xl`), a top-level key, a component or a look in `components` - naming the key and the fix:

```
The types of 'palette.brand' are incompatible between these types.
  Type '{ main: string; ... }' is not assignable to type '"Your themes add keys the built-in theme does not have. Register them once: declare module '@gild-ui/core/theme' { interface Register { themes: typeof themes } }"'.
```

So the provider of the app is where a missing registration shows, not the first component that reads a custom token. The same holds for `ThemeProvider` of `@gild-ui/vue` and `@gild-ui/react-native`.

**The server theme.** A server component has no provider above it to read, so the app gives the engine one theme for it, once, in its setup module: `configure({ serverTheme: themes.light })` from `@gild-ui/react/engine` (see [the engine entry](./engine.md)). `serverTheme` is the theme of anything with no provider above it, on the server and in the browser: server components, a client component with no provider, and the first render of the page. The setup module is its own file next to the themes (`src/theme/setup.ts`), which calls its `setup()` as it loads, and each entry of the app that runs first imports it before any other import; `defineThemes` only defines the themes: it records nothing.

Pass the themes to `ThemeProvider` as usual: the tokens are CSS variables, so the page's theme decides their values, and `components` and `defaults` are read from the server theme. The engine then holds one theme for every render outside a provider. It is always your server theme, never the built-in one, so a server component reads the keys only your themes have (`useTheme().chart.grid`). `ThemeProvider` is a client component: a server component does not render it, and needs no provider.

**Nested providers.** A `ThemeProvider` gives its theme to what is below it, and a provider inside another one renders its own theme at all times; only the outermost one stands in for the server theme until the browser has hydrated (below).

**The app's element as the root.** The outermost provider declares its theme on `:root`. Given `isRoot`, a provider of one theme renders no element, no class and no rule, and the app puts `themeClass(theme)` (from `@gild-ui/react`) on an element above it, usually `<html>`: that class declares the theme, which still reaches every component below the provider. See [the provider's page](../src/theme/README.md#the-apps-element-as-the-root).

In development, the first `ThemeProvider` on an engine that `configure` never set up warns once: `[gild-ui] configure(...) was never called: call it once, in the setup module of your app, with your default theme (configure({ serverTheme: themes.light })).` There is no warning in production.

**The server renders the default theme.** The server never knows which theme the browser chose (no cookie, no request header carries it), so it always renders your default theme. Given one `theme`, the outermost `ThemeProvider` does the same while the browser hydrates, whatever its `theme` prop is, so the HTML matches and React warns of nothing; right after hydration it renders its `theme` prop, once, and a visitor whose theme is not the default sees the default for a moment first. A page whose visitor chooses the theme gives the provider every theme instead (`themes`, below): the server's HTML holds them all, a script in the head shows the chosen one before the first paint, and nothing is corrected. A provider inside another one renders its own theme at all times.

A server component is not corrected either: only its HTML reaches the browser. Its colours, spacing and font sizes are CSS variables, so they follow the provider's theme; its raw tokens (breakpoints, sizes, typography, layout, transitions and `defaults`) are written into its classes with the default theme's values. Keep raw tokens the same in every theme: in development `defineThemes` compares every theme with the first (the one you pass to `configure` as `serverTheme`) and warns once when one differs (`[gild-ui] Theme "dark" and "light" differ at typography.h1.fontSize: ...`), and there is no warning in production.

**Raw parts: `$modes`.** A token is a CSS variable, except what is not a CSS value: breakpoints, transitions, sizes, typography, layout, `components` and `defaults` stay real values (`asIs`). That is data in the theme, under the reserved key `$modes`, which `baseTheme`, and so `lightTheme` and `darkTheme`, carries (the library marks those parts with `asIs()` through `defineTheme`). `$modes` is plain data, so it survives `createTheme`, `defineThemes`, a spread, `JSON.stringify` and a server sending its theme to the browser, and it is never a token: it is no variable, no scale, no entry of the token pages. An app adds its own raw parts with the same helpers in its own theme: mark the part where you write it (`asIs`, `val`, `fallback`, `variable`) and call `defineTheme` on the theme once:

```ts
import { asIs, defineTheme } from '@gild-ui/react/engine'
import { createTheme, lightTheme } from '@gild-ui/core/theme'

// `chart.grid` is a real value in JavaScript, not a CSS variable.
const light = defineTheme(createTheme(lightTheme, { chart: asIs({ grid: '#222222' }) }))
```

The marks are what a style function's `theme` is typed by: a part that is not marked is a `var(--...)` reference in the type, so it cannot be used as a number (`theme.chart.size * 2` is a type error), and a part marked `asIs()` or `val()` keeps its real type (see [the theme a style function is given](./style.md#the-theme-a-style-function-is-given)).

`defineTheme` keeps the `$modes` the theme already has (the library's) and adds yours; it returns plain data, so the result goes to `defineThemes` as any theme does. A CSS-wide keyword (`inherit`, `initial`, `unset`, `revert`) is written as itself with no mark, so `text.inherit` needs nothing.

The outermost provider declares its theme on `:root`, so the page (`<body>`) follows the switch; a provider inside another one scopes its theme to its own subtree.

**Every theme has the same keys.** The types check it at the `defineThemes` call, at every depth, and the error names the theme and the key: `Theme "dark" is missing palette.brand, which "light" has`. The values may differ. Without a registration the components accept only the built-in values.

**Limits**

- A misspelt key in a lone theme becomes a new key (`palette.primray`): the other themes catch it, since they lack it; with one theme, a use of it does.
- Some values are checked where the theme is used, not in the theme file: the `defaultProps` values and variant `props` values of the props the registered themes widen (`color`, `size`, `variant`, `mb`, `marginThreshold`). In development `ThemeProvider` warns about a default outside the catalog's listed values.
- In the registered theme's own style callbacks, reading a derived `ownerState` prop (`variant`, `color`, `size`) makes TypeScript read the theme it is building. Write the callback's return type (`({ ownerState }): CSSObject => ...`) to break the loop. The other `ownerState` fields (`fullWidth`) read fine.
- `theme` in a `components` callback is the built-in shape (the tokens Gild UI knows), not the registered theme: the callbacks are part of the themes the registration reads.
- Do not annotate a theme with `Theme` in the theme file (`const light: Theme = ...`): `Theme` is the registered theme, which is the type of these themes, so the annotation reads the theme it annotates and TypeScript fails (`'light' is referenced directly or indirectly in its own type annotation`). Leave the theme unannotated: `createTheme` types it.

**Style props follow the registered themes.** Once you register, `p`, `m`, `gap`, `bg`, `color`, `fontSize`, `borderRadius` and the other style props of every component take the keys of your themes' scales, in strict mode: `<View p="huge" />` compiles when a theme has `space.huge`; `p="nope"` and a raw value (`p="13px"`) are errors, and a responsive value takes your breakpoint names (`p={{ xs: 'huge', md: 2 }}`). The size props (`width`, `height`, `minWidth`, ...) still take lengths (`width="320px"`) beside the `sizes` keys. Write nothing beyond the registration above. A value that is not a token goes in a `styled` component or a `StyleSheet` entry. To take raw values back, opt out in the `Register` of the style props, for every scale or for some:

```ts
declare module '@soroush.tech/styled-system' {
  interface Register {
    values: 'wide' // or { space: 'wide' }
  }
}
```

An app that registers no themes keeps the loose types.

## Several themes and a switch

Give the outermost `ThemeProvider` all of your themes, `themes` (the record `defineThemes` returns), and the name to show while the visitor has chosen none, `defaultTheme` (`'system'` follows the system's colour scheme; left out, it is `'system'` with `system`, else the first name). Following the system is opt-in: `defaultTheme="system"`, or `system` (`true` for the themes named `light` and `dark`) beside a named default, which lets the visitor choose `'system'`. Every theme is then in the page's CSS, keyed by an attribute on `<html>` (`data-theme="dark"`):

- **`ThemeScript`**, in the head of the page, puts the stored choice on `<html>` before the first paint. The server's HTML is the same for every visitor and holds every theme, so a server-rendered page and a statically built one both show the chosen theme from their first frame, and the browser hydrates on that HTML with nothing to correct.
- **`useSwitchTheme()`** returns `[name, setTheme]`. `setTheme('dark')` stores the choice in `localStorage` and writes the attribute: the whole page switches through CSS, and no styled component renders again (what reads `name` or `useTheme()` does). `setTheme('system')` follows the system again.

The page, in any framework that renders its HTML on a server or at build time (Vike, Next.js, Astro, ...):

```tsx
// src/theme/themes.ts - the module the server and the browser import
export const themes = defineThemes({ light, dark }, components)

// The head of the page, rendered on the server: a root layout, a +Head, a layout's <head>.
// ThemeScript has no hook and no context, so a server component renders it.
import { ThemeScript } from '@gild-ui/react/ThemeScript'

;<html lang="en" suppressHydrationWarning>
  <head>
    <ThemeScript names={['light', 'dark']} defaultTheme="system" nonce={nonce} />
  </head>
  <body>
    <Providers>{page}</Providers>
  </body>
</html>

// The provider, once, around the app (a client component).
import { ThemeProvider } from '@gild-ui/react/ThemeProvider'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider themes={themes} defaultTheme="system">
      {children}
    </ThemeProvider>
  )
}

// The switch, anywhere below it.
import { useSwitchTheme } from '@gild-ui/react/useSwitchTheme'
import { useTheme } from '@gild-ui/react/useTheme'

export function ThemeSwitch() {
  const [, setTheme] = useSwitchTheme()
  // The theme shown: the system's while the switch follows it, when `name` is 'system'.
  const isDark = useTheme().colorScheme === 'dark'
  return (
    <Switch
      checked={isDark}
      onChange={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label="Dark theme"
    />
  )
}
```

- **The same names for both.** `ThemeScript` takes the names of `themes` and the same `defaultTheme`, and the same `attribute`, `storageKey` and `system` when the provider changes them. `nonce` is the nonce of a strict script policy.
- **`suppressHydrationWarning` on `<html>`**: the script adds an attribute the server did not render. A page that renders `<html>` outside React (a string the server writes) needs nothing.
- **`name` is `undefined` on the server and while the page hydrates**, then the name the script applied (on a page rendered only on the client, the default's name from its mount while nothing is chosen), or `'system'` while the switch follows the system (a `'system'` default with nothing chosen: no attribute is written then, so CSS of your own matches the scheme with `when('dark')`, not `[data-theme="dark"]`). A control that shows it (the switch above) shows the default for that moment. What CSS decides is right at the first paint (every token, `color-scheme`, a style under `when(name)`); what JavaScript decides follows the hydration (`name`, `useTheme()`, markup chosen from them). To draw one thing or another with no wait, draw both and show one with `when`: `styled('span')({ display: 'inline', [when('dark')]: { display: 'none' } })`.
- **The names are the registered themes'**: `setTheme` takes `'light' | 'dark'` once `Register` holds `typeof themes`, and `useSwitchTheme<typeof otherThemes>()` names another set. `color="brand"` and every other key the themes add stay typed as with one theme.
- **The colour scheme of a name** is its theme's `colorScheme`: `whenScheme('dark')` matches a name of your own (`brand`, `night`) by its theme. Give `colorSchemes` where a name shows another scheme than its theme says.
- **Keep raw tokens the same in every theme.** A switch changes CSS variables only: a raw token (breakpoints, sizes, typography, layout, transitions, `defaults`, `components`) is written with the default theme's values. `defineThemes` warns in development when two themes differ in one, and so does the provider for themes that did not pass through it (anywhere but production, so a test run sees it too).
- **The theme from your own state.** `theme="dark"` beside `themes` shows that name and ignores the switch: `useSwitchTheme()` gives that name after mount, and follows the prop when it changes; with the prop removed the provider shows the stored choice again.
- **An area of its own.** A provider inside another one with `themes` follows the page (`{ light: dark, dark: light }` is an area in the opposite colours); with a `switchKey` it has a switch of its own, which `useSwitchTheme('panel')` reads and sets.
- **A page rendered only in the browser** has no server HTML for the script to run in: the provider applies the stored choice as it mounts, before the first paint.
- **The theme the visitor chose, on the server.** A page rendered for each request can render the chosen theme, not the default: `themeCookie()` of `@gild-ui/react/cookie` in `configure` keeps each choice in a cookie too, `withThemeCookies` of `@gild-ui/react/server` runs the render with the request's `Cookie` header, and `themeAttributes` of `@gild-ui/react/ThemeScript` puts the choice on `<html>` ([the server entry](./server.md#withthemecookies-the-theme-the-visitor-chose); on Next.js, [`@gild-ui/next/cookie`](./next.md#theme-cookies)). `name` is then the chosen one from the first render.

The same holds for `@gild-ui/vue` (`useSwitchTheme` in `setup`, its `name` a ref), `@gild-ui/react-native` (the choice is kept in memory, and there is no page to paint before, so no `ThemeScript`) and `@gild-ui/react-hybrid` (`ThemeScript` renders nothing on a phone).

## Extending the type system

`Theme` (from `@gild-ui/core/theme`) is your theme: the registered one, with every key your themes add, or the built-in shape (the tokens Gild UI knows) while you register none. Every component prop that reads a scale is typed from it, so the registration above types every token your themes add - write no declaration for one:

```ts
const light = createTheme(lightTheme, {
  palette: {
    'brand-primary': { main: '#00b25f', light: '#66ffb2', dark: '#007a3d', contrastText: '#000' },
  },
  background: { tertiary: '#101418' },
  sizes: { xl: { paddingTop: 2, paddingBottom: 2, paddingLeft: 4, paddingRight: 4, fontSize: 2 } },
  radii: { blob: px(24) },
  elevations: { low: '0 1px 2px', mid: '0 2px 6px', high: '0 6px 18px' }, // a whole new scale
})
```

With the themes registered, `<Button color="brand-primary" size="xl">`, `<View bg="tertiary">` and `<Chip shape="rounded" borderRadius="blob">` typecheck, a misspelt key does not, and `useTheme().elevations.mid` is a string. The key types have names, for an app's own props: `ThemeColor`, `ThemeSize`, `ThemeSpaceKey`, `ThemeBreakpoint` and `ThemeTypography` are `keyof Theme['palette']`, `keyof Theme['sizes']`, and so on.

`createTheme` takes a new key on `palette`, `sizes`, `background`, `text`, `border`, `radii`, `fonts` and `space`, and a new top-level scale. A new key on another scale (`typography`, `zOrder`, `borderWidths`, ...) goes on the base the theme is built from: `createTheme({ ...lightTheme, typography: { ...lightTheme.typography, display: { element: 'h1', fontSize: 9 } } }, {...})`. A new palette color is a whole `PaletteEntry` - components read `.main` and `.contrastText` - and the types ask for all four fields.

The scale interfaces (`ThemePalette`, `ThemeSizes`, ...) stay open to declaration merging on `@gild-ui/core/theme`, for what has no registered theme to read: a library that adds a theme key for its components (as `@gild-ui/react-markdown` adds `theme.mermaid`; the markdown packages' shared `theme.syntax` is declared once in `@gild-ui/core/syntax`), and the breakpoint names below. An app does not need them.

## Reading the theme and the window

`useTheme` returns the active theme, `useDefaultProps(name)` a component's `theme.components[name].defaultProps`, and `withTheme` hands the theme to a class component. For what a style cannot do - render one structure or another - `useMediaQuery(query, { defaultMatches })` answers a media query: `defaultMatches` (false unless given) on the server and in the first render of a hydration, so the HTML of the server and the hydration agree, and the browser's answer at once after. Prefer a CSS media query or a container query from `theme.breakpoints` whenever a style is enough.

```tsx
import { useMediaQuery } from '@gild-ui/react'

const isWide = useMediaQuery('(min-width: 900px)')
```

## Breakpoints and layout

`theme.breakpoints` and `theme.layout` hold the page's layout system: where it changes, how many
columns it has, its margins and gutters, its side panels and the top bar. Everything responsive is
CSS - no component measures the window in JavaScript - so a prerendered page lays out the same
with JavaScript off. Gild UI ships these as tokens and building blocks (`AppBar`,
`Sidebar`, `Drawer`, `Grid`, `Flex`); each app composes its own pages from them.

### `theme.breakpoints` - window classes

Each key is a range: its value is where the range starts, and it holds until the next key. The
theme writes the start because media queries are min-width. `xs` starts at 0, so it applies
everywhere until `sm` overrides it.

```ts
breakpoints: { xs: px(0), sm: px(600), md: px(840), lg: px(1200), xl: px(1600) }
```

| Key  | Range       | Material 3 window class |
| ---- | ----------- | ----------------------- |
| `xs` | 0-599px     | compact                 |
| `sm` | 600-839px   | medium                  |
| `md` | 840-1199px  | expanded                |
| `lg` | 1200-1599px | large                   |
| `xl` | 1600px+     | extra-large             |

They are window classes, not devices: a class is about the space the window has. Responsive props
use them by name - each key from its size up - or by position:

```tsx
<View display={{ xs: 'none', md: 'block' }} />
<View p={[2, 3, 4]} />                         // xs, sm, md
<View p={{ xs: 2, cqSm: 4 }} />                // cq keys: container queries on the same sizes
```

For hand-written styles, `theme.breakpoints` carries the query helpers (also exported for
`baseTheme` as `up`, `down`, `only`, `between`, `not` and `containerQueries`):

```ts
const Panel = styled.div(({ theme }) => ({
  padding: 16,
  [theme.breakpoints.down('sm')]: { padding: 8 }, // @media (width < 600px)
  [theme.breakpoints.only('md')]: { padding: 24 }, // @media (840px <= width < 1200px)
}))
```

Every form, the container queries, the units and the order blocks are written in are covered in
the styled-system [Breakpoints](https://github.com/soroush-tech/styled-system/blob/main/docs/breakpoints.md) guide.

### `theme.layout` - layout tokens per window class

`xs` is complete; each later class lists only what changes and is merged over the ones before it.
With `baseTheme`:

| Class | Columns | Margin / gutter | Content    | Start panel | End panel   | Top bar |
| ----- | ------- | --------------- | ---------- | ----------- | ----------- | ------- |
| `xs`  | 4       | 16 / 16         | fluid      | hidden      | hidden      | 64      |
| `sm`  | 8       | 32 / 16         | fluid      | rail 72     | hidden      | 64      |
| `md`  | 12      | 24 / 24         | fluid      | rail 72     | overlay 360 | 64      |
| `lg`  | 12      | 24 / 24         | fixed 1200 | rail 72     | overlay 412 | 64      |
| `xl`  | 12      | 24 / 24         | fixed 1600 | inline 280  | inline 412  | 64      |

- **Units** - `margin` and `gutter` are `theme.space` keys, so they move with the spacing scale.
  Bar heights, panel widths and `maxWidth` take a space key or any CSS length.
- **Columns** - 1 to 16. 12 is the default from `md` up.
- **Panels** - `start` and `end` follow the writing direction (they swap in RTL). `mode` is
  `inline` (beside the content at `width`), `collapsed` (a rail at `railWidth`), `overlay` (over
  the content at `width`) or `hidden`. A panel first declared at a later class needs its `mode`,
  `width` and `railWidth` there.
- **Bars** - `top` (and an optional `bottom`) heights; `0` removes an inherited bar.

These are tokens: the app places its own `AppBar`, `Sidebar` and `Drawer` with them, and the
design studio draws them on its frames.

### The `layout` prop - the page frame everywhere, the columns on a Grid

`layout` turns the content tokens into CSS per window class. On any `View`-based component -
`Flex` included - it is the **frame**: the margin and the max width, and the element keeps its
own display. `Grid` adds the **columns** on top of that frame:

```tsx
<View layout>...</View>                                // the theme's frame
<Flex layout gap={3}>...</Flex>                        // the frame, a flex column inside
<Grid layout>...</Grid>                                // the frame and the theme's columns
<Grid layout gap={2}>...</Grid>                        // its own gutter: 16px at every class
<Grid layout gap={{ xs: 2, md: 4 }}>...</Grid>         // 16px, then 32px from md up
<Grid layout={{ lg: { columns: 16 } }}>...</Grid>      // 16 columns from lg up
<Grid layout={{ maxWidth: '1280px', md: { columns: 6 } }}>...</Grid> // both
```

- **The frame** - the full width of its parent (`width: 100%`, border-box) with the margin as
  `padding-inline`; in fixed mode capped by `max-width` and centred. It spans its parent in any
  context - a block, a grid item, a flex column or row - so the frame owns its width: size it
  with `maxWidth`, not `width`.
- **Grid** - `grid-template-columns: repeat(N, minmax(0, 1fr))` and the gutter as `column-gap`.
- **The gutter is the grid's `gap`** - its own `gap` or `columnGap` (`columnGap` wins), single,
  per class (`{ md: 4 }`) or as an array, sets `column-gap` at every class it covers; where it is
  not set, the theme's gutter applies. Rows take `gap`'s row half or `rowGap`. On a `Flex` or a
  `View`, `gap` is plain flexbox spacing.
- **Children take `span`** - how many columns of a grid an element takes, on any `View`-based
  component: `span={6}`, per class `span={{ xs: 4, md: 6 }}`, or `span="full"` for the whole row
  whatever the column count (`grid-column: 1 / -1`, in any grid).
- A field in the value (`maxWidth: '1280px'`) replaces the theme's at every class; whatever it
  does not set still follows the theme. An entry under a class name replaces it **from that class
  up**, mobile-first like every responsive prop, on top of the fields.
- **The layout owns the column tracks, inline padding and max width** it writes: an explicit
  `gridTemplateColumns`, padding or `maxWidth` on the same element does not override them from the
  second class up. A grid with tracks of its own leaves `layout` off and sits inside a frame.

### Layout: one way per intent

Generated code, agents and people write each layout intent one way:

| Intent                                           | Write                                                       | Not                                                       |
| ------------------------------------------------ | ----------------------------------------------------------- | --------------------------------------------------------- |
| Content on the page frame, no columns            | `<View layout>`, or `<Flex layout>` for a flex stack or row | `maxWidth` + `mx="auto"` + `px`, a custom frame component |
| A section on the theme's columns                 | `<Grid layout>`                                             | hand-written tracks on a page section, `Flex` with widths |
| The app's layout                                 | `theme.layout`, built with `createTheme`                    | layout values written on every page                       |
| A page's (or a region's) own layout              | `<LayoutProvider layout={...}>` around the page             | the same `layout` value on each section, a nested theme   |
| A section's own columns, margin or max width     | `layout={{ md: { columns: 6 } }}`, `layout={{ maxWidth }}`  | helpers that repeat a value per class                     |
| A section's own gutter                           | `gap={2}` / `gap={{ xs: 2, md: 4 }}` on the `Grid`          | a `gutter` field, `gap` and `columnGap` both              |
| A child taking N columns                         | `span={6}` / `span={{ xs: 4, md: 6 }}`                      | `gridColumn="span 6"`                                     |
| A child taking the whole row                     | `span="full"`                                               | `grid-column: 1 / -1`, `style`, column-count objects      |
| Space between rows only                          | `rowGap`                                                    | margins on the children                                   |
| A grid with tracks of its own (`auto-fill`, ...) | a plain `Grid` without `layout`, inside a frame             | `layout` plus `gridTemplateColumns`                       |

The same page without the prop needs every value written out - and stops following the theme:

```tsx
<Grid
  gridTemplateColumns={{
    xs: 'repeat(4, minmax(0, 1fr))',
    sm: 'repeat(8, minmax(0, 1fr))',
    md: 'repeat(12, minmax(0, 1fr))',
  }}
  columnGap={{ xs: 2, md: 3 }}
  px={{ xs: 2, sm: 4, md: 3 }}
>
  ...
</Grid>
```

### Your own breakpoints and layout

Override values with `createTheme`, like any scale:

```ts
const theme = createTheme(lightTheme, {
  breakpoints: { md: px(900) },
  layout: { lg: { content: { maxWidth: px(1280) } } },
})
```

The helpers on `theme.breakpoints` are rebuilt from the merged sizes. `createTheme` merges, so
it can change values and add a larger breakpoint after the existing ones, but not remove or rename
one. To use your own names, declare them by augmenting `BreakpointOverrides` (`true` adds a name,
`false` removes a default) and replace the scale and the layout on the base. This is the one
declaration an app may still need: a registered theme adds names, but the default ones are in the
built-in types until a declaration removes them.

```ts
declare module '@gild-ui/core/theme' {
  interface BreakpointOverrides {
    mobile: true
    tablet: true
    web: true
    xs: false
    sm: false
    md: false
    lg: false
    xl: false
  }
}

const theme = createTheme(
  {
    ...lightTheme,
    breakpoints: withBreakpointHelpers({ mobile: px(0), tablet: px(768), web: px(1280) }),
    layout: { mobile: { ...a complete entry... }, tablet: { ... }, web: { ... } },
  },
  {}
)
```

Responsive props, `cq` keys (`cqTablet`), the helpers and the `layout` keys all follow the new
names.

## The scale interfaces

| Scale           | Key in Theme           | Interface                 |
| --------------- | ---------------------- | ------------------------- |
| Palette         | `theme.palette`        | `ThemePalette`            |
| Text colors     | `theme.text`           | `ThemeText`               |
| Backgrounds     | `theme.background`     | `ThemeBackground`         |
| Borders         | `theme.border`         | `ThemeBorder`             |
| Space           | `theme.space`          | `ThemeSpace`              |
| Breakpoints     | `theme.breakpoints`    | `ThemeBreakpoints`        |
| Layout          | `theme.layout`         | `ThemeLayout`             |
| Sizes           | `theme.sizes`          | `ThemeSizes`              |
| Radii           | `theme.radii`          | `ThemeRadii`              |
| Border widths   | `theme.borderWidths`   | `ThemeBorderWidths`       |
| Fonts           | `theme.fonts`          | `ThemeFonts`              |
| Font weights    | `theme.fontWeights`    | `ThemeFontWeights`        |
| Line heights    | `theme.lineHeights`    | `ThemeLineHeights`        |
| Letter spacings | `theme.letterSpacings` | `ThemeLetterSpacings`     |
| Typography      | `theme.typography`     | `ThemeTypographyVariants` |
| Avatar sizes    | `theme.avatar`         | `ThemeAvatarSizes`        |
| Icon sizes      | `theme.icon`           | `ThemeIconSizes`          |
| Skeleton tokens | `theme.skeleton`       | `ThemeSkeleton`           |
| Control tokens  | `theme.control`        | `ThemeControl`            |
| Shadow tokens   | `theme.shadow`         | `ThemeShadow`             |

## The spacing scale

`theme.space` steps on an 8px unit, and every step is a whole pixel. The same steps serve padding,
margin, `gap` / `rowGap` / `columnGap`, the `layout` margin and the grid's gutter:

| Step | `0` | `0.125` | `0.25` | `0.5` | `0.75` | `1` | `1.25` | `1.5` | `1.75` | `2` | `3` | `4` | `5` | `6` | `7` | `8` | `9` | `10` |
| ---- | --- | ------- | ------ | ----- | ------ | --- | ------ | ----- | ------ | --- | --- | --- | --- | --- | --- | --- | --- | ---- |
| px   | 0   | 1       | 2      | 4     | 6      | 8   | 10     | 12    | 14     | 16  | 24  | 32  | 40  | 48  | 56  | 64  | 72  | 80   |

Below 4px, lines are border widths (`theme.borderWidths`). Use `0.125` and `0.25` only for a gap
that should be a hairline - a 1px or 2px gap the background shows through, as in a grid of tiles
on a coloured `Grid`: `<Grid layout gap={0.125} bg="grid">`.
| Defaults | `theme.defaults` | `ThemeDefaults` |
| Components | `theme.components` | `ThemeComponents` |

The contract is verified against the real published d.ts by `type-tests/augmentation.ts` (`pnpm test:types`), so it can't silently break in a release.
