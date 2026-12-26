# ThemeProvider

Provides the theme of the tree - one theme (`theme`), or all of the app's themes and a switch between them (`themes`) - a thin wrapper over the engine's provider plus the optional `defaults` merge (see [`docs/theming.md`](../../docs/theming.md)).

```tsx
import { ThemeProvider } from '@gild-ui/react'

// Zero-config: the built-in dark theme.
<ThemeProvider>{app}</ThemeProvider>

// Your theme - written from scratch or extended from a built-in via createTheme.
<ThemeProvider theme={brandDark}>{app}</ThemeProvider>

// All of your themes: the page shows the one the visitor chose (`useSwitchTheme`).
<ThemeProvider themes={themes} defaultTheme="system">{app}</ThemeProvider>
```

---

## Props

| Prop       | Type            | Default         | Description                                                                                                |
| ---------- | --------------- | --------------- | ---------------------------------------------------------------------------------------------------------- |
| `children` | `ReactNode`     | -               | Required child tree                                                                                        |
| `theme`    | `Theme`         | built-in `dark` | The active theme; beside `themes`, the name to show, which then ignores the switch.                        |
| `defaults` | `ThemeDefaults` | -               | Component default token/variant keys, merged into the theme (e.g. `{ size: 'compact' }`).                  |
| `isRoot`   | `boolean`       | `false`         | The app's own element holds the theme: see [The app's element as the root](#the-apps-element-as-the-root). |

Given all of the app's themes:

| Prop           | Type                            | Default          | Description                                                                                                                                           |
| -------------- | ------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `themes`       | `{ [name]: Theme }`             | -                | Every theme, by name (`defineThemes`'s result); `system` is no name.                                                                                  |
| `defaultTheme` | a name, or `'system'`           | see description  | The name shown while none is chosen; the outermost provider's is `'system'` with `system`, else the first name.                                       |
| `switchKey`    | `string`                        | -                | A provider inside another one: a switch of its own, which `useSwitchTheme(switchKey)` reads.                                                          |
| `colorSchemes` | `{ [name]: 'light' \| 'dark' }` | each theme's own | The colour scheme of a name, where it is not its theme's `colorScheme`.                                                                               |
| `system`       | `true`, or `{ light, dark }`    | -                | Follows the system's colour scheme: `true` for `light` and `dark`, or the names `'system'` picks. Without it only `defaultTheme="system"` follows it. |
| `attribute`    | `` `data-${string}` ``          | `data-theme`     | The attribute of `<html>` that holds the name.                                                                                                        |
| `storageKey`   | `string`                        | `umber-theme`    | The `localStorage` key of the choice.                                                                                                                 |

When `defaults` is provided, the provider merges it into the theme via `createTheme(theme, { defaults })` (memoized). Otherwise the theme passes through untouched.

Server component: it renders in a React Server Component, with no client code.

## Switching

Give the provider `themes`, render `ThemeScript` with the same names in the head of the page, and switch with `useSwitchTheme()`: the stored choice is on the page before its first paint, and a switch changes CSS variables only, so no styled component renders again.

```tsx
<ThemeScript names={['light', 'dark']} defaultTheme="system" />

<ThemeProvider themes={themes} defaultTheme="system">{app}</ThemeProvider>

const [name, setTheme] = useSwitchTheme()
setTheme('dark')
```

See [Several themes and a switch](../../docs/theming.md#several-themes-and-a-switch).

## The app's element as the root

Without `isRoot`, the outermost provider declares its theme on `:root` and renders no element. With it,
the provider renders no element, no class and no rule: the app puts `themeClass(theme)` (exported by
`@gild-ui/react`) on an element above it, usually `<html>`, and that class declares the theme. The theme
still reaches every component below the provider, and a provider below it is a nested one, with a wrapper of
its own. `isRoot` is for a provider given one theme; one given `themes` declares the whole set itself.

```tsx
import { ThemeProvider, themeClass } from '@gild-ui/react'

;<html className={themeClass(themes.light)}>
  <body>
    <ThemeProvider theme={themes.light} isRoot>
      {app}
    </ThemeProvider>
  </body>
</html>
```

Give `themeClass` and the provider the same theme. On a server render the provider sends the rule of that
class with the page, so `themeClass` is called before it renders (the root layout, above it, is).

## The default theme - the theme of server components

A server component has no provider above it to read. The app calls `configure` (from
`@gild-ui/react/engine`) once, in its setup module, with its `serverTheme`, and the engine takes it as
its base theme. `useTheme()`,
`useDefaultProps` and every component's styles read it there: `components` and `defaults` as real
values, the tokens as CSS variables, so the page's theme (light or dark) decides their colors. Put
`configure` in a `setup()` that each entry of the app calls first (the server, the build and the browser
share one configuration). A client component
with no provider above it reads it too. See [`docs/consumer/setup.md`](../../docs/consumer/setup.md).

The engine's base theme is the library's built-in `darkTheme` until an app defines its themes, so
an app that never calls `configure` renders with the engine's own defaults and warns once in
development.

```tsx
export const themes = defineThemes({ light, dark }, components)
configure({ serverTheme: themes.light })
```

## LayoutProvider - a page's own layout

An app has one `theme.layout`; a page that needs its own frame - a wider max width, other
margins, other panels - wraps itself in a `LayoutProvider`:

```tsx
// Defined outside the component: a new object on every render re-derives the theme.
const designSystemPage: ThemeLayout = { lg: { content: { maxWidth: '1376px', margin: 6 } } }

<LayoutProvider layout={designSystemPage}>...the page...</LayoutProvider>
```

Inside it, `View`, `Flex` and `Grid` with `layout`, and `useTheme().layout`, see the theme's layout
with the page's values merged on top, field by field. It derives the theme from the one around it
and changes nothing else - colours, typography, breakpoints and light/dark switching stay the
app's. A value holds from its breakpoint up, until the page sets it again (the page's `lg` max
width also covers `xl`, where the theme would change it). Providers nest: an inner one builds on
the outer. Without a `ThemeProvider`, it builds on `darkTheme`.

| Scope              | Where                          |
| ------------------ | ------------------------------ |
| The app            | `theme.layout` (`createTheme`) |
| A page or a region | `<LayoutProvider layout>`      |
| One section        | the element's `layout` prop    |

## Related

- `createTheme(base, overrides)` - deep-merge primitive for building themes ([`docs/theming.md`](../../docs/theming.md)).
- `theme.components` - per-component customization the provider carries along ([`docs/customization.md`](../../docs/customization.md)).
