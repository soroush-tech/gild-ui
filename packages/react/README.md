# @gild-ui/react

[![npm version](https://img.shields.io/npm/v/@gild-ui/react.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/react)
[![npm downloads](https://img.shields.io/npm/dm/@gild-ui/react.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/react)
[![coverage](https://codecov.io/gh/soroush-tech/gild-ui/branch/main/graph/badge.svg?flag=react)](https://app.codecov.io/gh/soroush-tech/gild-ui?flags%5B0%5D=react)
[![unpacked size](https://img.shields.io/npm/unpacked-size/@gild-ui/react.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/react)
[![types included](https://img.shields.io/npm/types/@gild-ui/react.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/react)
[![license](https://img.shields.io/npm/l/@gild-ui/react.svg?cacheSeconds=86400)](./LICENSE)

**Your design system. Your tokens. Your rules.**
A fully typed React component library where nothing is hardcoded - every color, scale, and default belongs to you, not the package.

Tired of forking a component library just to change a color? Every token here is designed to be overridden - theming isn't an afterthought, it's the whole point.

## Install

```sh
npm i @gild-ui/react @gild-ui/core
```

Or let the command line, released with Gild UI at its version, do it and write the theme, the providers and the setup: `npx @gild-ui/cli create my-app` starts a new app, `npx @gild-ui/cli init` sets up the one you have, and `npx @gild-ui/cli migrate` moves an app to the latest version ([command line](https://gild-ui.soroush.design/cli/)).

`@gild-ui/core` holds the theme your app writes (`createTheme`, `defineThemes`), imported as `@gild-ui/core/theme`. `react` and `react-dom` are peer dependencies, and React 19.2 or later is required. The styling engine (UmberStyle, the `@umber-style/*` packages) is an internal implementation detail - it ships as a regular dependency, not a peer, so you never install it yourself.

---

## Use it with AI tools

Two skills teach a coding agent how to build with this library: a house-style skill, and a
WCAG 2.2 AA skill for contrast, labels, landmarks and accessibility tests. Both install for
whichever agents you use:

```sh
npx skills add soroush-tech/gild-ui
```

An MCP server serves this library's component inventory, every component's props
reference, and the live token contract, so an AI assistant writes against the real API
instead of guessing. Add the hosted server, `https://mcp.gild-ui.soroush.design`, to any MCP
client; in Claude Code:

```sh
claude mcp add --transport http gild-ui https://mcp.gild-ui.soroush.design
```

It also runs locally over stdio (`npx -y @gild-ui/mcp`). Claude Code users can
install the plugin instead, which brings the skills, the server and a UI review agent in
one step:

```sh
claude plugin marketplace add soroush-tech/gild-ui
claude plugin install gild-ui@soroush-tech
```

Any other tool can read [gild-ui.soroush.design/llms.txt](https://gild-ui.soroush.design/llms.txt).
See [`@gild-ui/mcp`](../mcp) for the full tool list.

---

## Importing

Import components by subpath, the styling system from the root:

```ts
import { Typography } from '@gild-ui/react/Typography'
import { Flex } from '@gild-ui/react/Flex'
```

The styling system comes from the root `@gild-ui/react` - `ThemeProvider`, `LayoutProvider`, `useTheme`, `useDefaultProps`, `useMediaQuery`, `withTheme`, `styled`, `css`, `keyframes`, `Global`, `StyleSheet`, `useStyle` and `withStyle` - and each name is also an entry point of its own (`@gild-ui/react/useTheme`). The style-prop functions (`space`, `system`, ...) are `@soroush.tech/styled-system`'s, and the theme (`baseTheme`, `createTheme`, the `Theme` type) is `@gild-ui/core/theme`'s: this package re-exports neither.

```ts
import { styled, css } from '@gild-ui/react'
import { type Theme } from '@gild-ui/core/theme'
```

`ThemeProvider` and the theme-value hooks (`useTheme`, `useDefaultProps`, `withTheme`):

```ts
import { ThemeProvider, useTheme } from '@gild-ui/react'
```

Overriding a component: its `style` prop takes entries of `StyleSheet.create` only, and on a component with more than one slot a theme can style, `slotProps` takes a `style`, a `className` and `data-*` and `aria-*` attributes for each of them (one whose only slot is its root takes `style` and `className` directly). A sheet that reads the theme (`StyleSheet.create((theme) => ...)`) gives a handle for each name, which `style` takes as it is (`style={sheet.card}`); `useStyle` reads the entries where a handle cannot go:

```ts
import { StyleSheet, useStyle } from '@gild-ui/react'
```

An element of your own takes entries through `apply` (`<img {...apply(styles.hero)} />`), and `at(key, style)` writes a key made at run time, such as a media query from `theme.breakpoints`, in an object style:

```ts
import { apply, at } from '@gild-ui/react'
```

`withStyle` and `withTheme` are the class-component twins of `useStyle` and `useTheme`: `withStyle(sheet)` hands a class the entries of a sheet as `styles`. See [Styling and overriding](./docs/style.md).

`Global` is on the root. The raw engine primitives for building your own global styles - `globalStyles`, and the SSR-only `CacheProvider`/`getStyleCache()` pairing - live at `/engine`, with `configure`, which the app calls once, in its setup module (`configure({ serverTheme: themes.light })`, [docs](./docs/engine.md)):

```ts
import { Global } from '@gild-ui/react'
import { configure, globalStyles, CacheProvider, getStyleCache } from '@gild-ui/react/engine'
```

`Global` (a function in its `styles` is given `StyleTheme`, as every style function is) applies app-wide CSS and should render inside `ThemeProvider` so it resolves against the active theme. `globalStyles(theme)` is the base reset this package owns - box-sizing, margin/table resets, the page's font on `html` from `theme.fonts.body`, and theme-driven body colors - compose it into your own `Global` styles array alongside your app's own concerns (webfont loading, and anything else app-specific stay entirely app policy; a font of your own on `body`, or on `html` in a `Global` after it, wins).

The component catalog - every component as data, for tools that place and write components (a
design tool's palette, a source writer) - lives at its own subpath and loads in plain Node
([docs](./docs/catalog.md)):

```ts
import { catalog } from '@gild-ui/react/catalog'
```

Server rendering with critical CSS (a Vike or other static or server renderer) is a separate, opt-in concern - that's what `CacheProvider` and its paired `getStyleCache()` are for. Give `CacheProvider` the cache `getStyleCache()` returns (the cache the engine writes to, so there is one cache on the page; `styleCache`, deprecated, is removed in 0.6), render, then read the CSS of the page from the same cache with `styleServer` from `@gild-ui/react/server`: `extractCriticalToChunks(html)` and `constructStyleTagsFromChunks(chunks)` give the `<style data-umber>` tags to put in the head ([docs](./docs/server.md)). Next.js App Router apps collect the styles with `StyleRegistry` from `@gild-ui/next` instead, which also works under a strict nonce policy ([docs](./docs/next.md), and `docs/consumer/setup.md`).

The theme the visitor chose can be rendered by the server too, from a cookie: `themeCookie()` of `@gild-ui/react/cookie` in the plugins of `configure`, `withThemeCookies` of `@gild-ui/react/server` around the render of each request, and `themeAttributes` of `@gild-ui/react/ThemeScript` on `<html>` ([docs](./docs/server.md#withthemecookies-the-theme-the-visitor-chose)); a Next.js app takes `themeCookie` and `readThemeChoices` of `@gild-ui/next/cookie` ([docs](./docs/next.md#theme-cookies)).

Right to left is opt-in: `configure({ serverTheme, plugins: [rtl()] })` (`rtl` and `dir` are exported by `@gild-ui/react/engine`) has every class hold both directions, the page picks by the `dir` attribute of `<html>`, and `Direction` (`@gild-ui/react/Direction`) keeps an area in its own direction ([docs](./docs/engine.md#right-to-left)).

The input memo is opt-in: `configure({ serverTheme, hasInputMemo: true })` has a styled component keep the class its style functions gave for the props they read and the theme, and skip them for the same props. Gild UI's own style functions depend on their props and the theme alone; a component of the app's whose functions read anything else turns it off for itself, `styled(tag, { inputMemo: false })` ([docs](./docs/engine.md#configure)).

The style memo is on: the library's cache remembers the class of a style by its contents and skips compiling the same contents again, which changes no class or rule. `configure({ serverTheme, hasStyleMemo: false })` turns it off, on the library's cache or on the `cache` given ([docs](./docs/engine.md#configure)).

The cache key and class prefix is `gild`, in every app; it is not an option. Server-rendered style elements carry `data-umber="gild ..."`, and the live element in the browser is `<style data-style="gild">`.

Motion is `@gild-ui/react/motion`: `keyframes` with `animation()` for a loop or an entrance, `transition()` for a change, the easings and `spring()`, which return plain style objects a server component uses, and the hooks for a value that moves every frame (`useMotionValue`, `useSpringValue`, `useInView`, ...), which client components call. Animate `transform` and `opacity` only ([docs](./docs/motion.md)).

The compiler writes the static CSS of the app's own styled components to CSS files in `vite build`: `gild()` of [`@gild-ui/vite-react`](../vite-react) in `vite.config.ts` and `compiled()` of `@gild-ui/vite-react/runtime` in the plugins of `configure`. It is a package of its own, so an app that does not build with Vite installs no Vite ([docs](../vite-react/README.md)). A Next.js app built with Turbopack wraps its config in `withGild` of `@gild-ui/next/config` and takes `compiled()` from `@gild-ui/next/runtime` ([docs](./docs/next.md#compile-styles-at-build-time)).

The engine packages are regular dependencies of this package, not peers, on purpose: an app installs nothing extra to render the components, and has no version to keep in step. An app never imports an engine package: what it needs of the engine is exported from this package (`StyleSheet`, `setNonceSource`, `getStyleCache`, `styleServer`, `withThemeCookies`, `themeCookie` from `/cookie`, `themeAttributes`, and motion from `/motion`), the compiler from `@gild-ui/vite-react`, and the registry of the Next.js App Router, `StyleRegistry`, and its compiler, `withGild`, from `@gild-ui/next`.

---

## Component inventory

### Layout & surfaces

| Component    | Purpose                                                                 |
| ------------ | ----------------------------------------------------------------------- |
| `ScrollArea` | A scrolling area with scrollbars drawn over its content, shown on hover |
| `View`       | Styled `div` primitive - the base building block                        |
| `Flex`       | `View` with flexbox defaults                                            |
| `Grid`       | CSS grid container                                                      |
| `Paper`      | Elevated surface with background and shadow                             |
| `Card`       | Content container built on `Paper`                                      |
| `Quote`      | Bordered quote / terminal-panel surface on `View`                       |
| `AppBar`     | Top application bar                                                     |
| `Drawer`     | Slide-in side panel                                                     |

### Content & data display

| Component    | Purpose                                                                                                                                                                                                                         |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Typography` | Text with variant → element mapping - the reference implementation for all components                                                                                                                                           |
| `Link`       | Anchor with theme-aware styling                                                                                                                                                                                                 |
| `Icon`       | Icon renderer                                                                                                                                                                                                                   |
| `Image`      | Image with styled-system props                                                                                                                                                                                                  |
| `Avatar`     | User/entity avatar                                                                                                                                                                                                              |
| `Table`      | Compound data table - exports `TableContainer`, `TableHead`, `TableBody`, `TableFooter`, `TableRow`, `TableCell`, `TablePagination`, `TablePaginationActions`, `TableSortLabel`, and `TableControl` from `@gild-ui/react/Table` |
| `Accordion`  | A heading that opens and closes a region - exports `AccordionSummary`, `AccordionDetails`, `AccordionActions` and `AccordionGroup` from `@gild-ui/react/Accordion`                                                              |

### Inputs & forms

| Component                                            | Purpose                                                                                   |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `Autocomplete`                                       | A field whose text finds an option in a list - one, several as chips, or free text        |
| `Fab`                                                | A floating action button: the one main action of a page, circular or extended             |
| `Button`, `ButtonGroup`, `ToggleButton`              | Actions and toggles                                                                       |
| `TextInput`                                          | Text field                                                                                |
| `Checkbox`, `Radio`, `Switch`                        | Selection controls                                                                        |
| `RangeInput`                                         | A slider - one value on a range, or two or more thumbs for a range of values              |
| `TransferList`                                       | Two lists and the buttons that move the checked items from one to the other               |
| `NumberInput`                                        | A field for a number - read in its locale, clamped to a range, stepped by keys or buttons |
| `Rating`                                             | A row of icons the user sets as a rating, or a read-only display of one                   |
| `NativeSelect`                                       | Low-level platform `<select>` - not recommended; use `Select native`                      |
| `Select`                                             | The select to use - custom listbox, or `native` for the platform picker                   |
| `MenuItem`                                           | Option row for `Select`'s listbox, and a menu row in a `MenuList`                         |
| `Form`, `FormControl`, `FormLabel`, `FormHelperText` | Form composition and labeling                                                             |
| `Pagination`                                         | Page navigation control                                                                   |

### Navigation & menus

| Component     | Purpose                                                                                                                                                                                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `NavTree`     | A tree of links to the pages of a site - groups of links, which can fold                                                                                                                                                                                           |
| `Breadcrumbs` | The trail of links from a site's root to the current page - a long one collapses behind a button that shows it all                                                                                                                                                 |
| `Menu`        | A trigger and the list of commands it opens - exports `MenuList` (the `role="menu"` list that owns the keyboard), `MenuDivider`, `MenuItems` (rows from data) and `ContextMenu` (the same list, opened at the pointer by a right-click) from `@gild-ui/react/Menu` |
| `Tabs`        | A row of tabs - exports `Tab`, `TabContext` (holds the value for a `TabList` and its panels), `TabList` (the `Tabs` of a `TabContext`), `TabPanel` (the content a tab shows) and `TabScrollButton` from `@gild-ui/react/Tabs`                                      |

### Feedback

| Component                            | Purpose                                                                                                              |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `FabMenu`                            | A fab that opens a stack of actions from the corner of a page                                                        |
| `Snackbar`                           | A transient message in a corner of the window, with auto-hide and an action                                          |
| `Alert`                              | An inline message with a severity, an icon, a title and an action - exports `AlertTitle` from `@gild-ui/react/Alert` |
| `Badge`                              | A count or a dot anchored over another element                                                                       |
| `Chip`                               | A compact tag: a label, an icon or avatar, a click and a delete                                                      |
| `CircularProgress`, `LinearProgress` | Determinate/indeterminate progress indicators                                                                        |
| `Skeleton`                           | Loading placeholder with pulse/wave animations                                                                       |
| `Backdrop`                           | Dimmed overlay behind modal surfaces                                                                                 |

### Transitions

| Component                       | Purpose                                                            |
| ------------------------------- | ------------------------------------------------------------------ |
| `Collapse`                      | Opens and closes its content by its height, or its width           |
| `Fade`, `Grow`, `Slide`, `Zoom` | Show and hide one child by opacity, scale, an edge or from nothing |

### Overlay & behavior primitives

| Component       | Purpose                                                                             |
| --------------- | ----------------------------------------------------------------------------------- |
| `Tooltip`       | A short description of one element, shown on hover, keyboard focus and a long touch |
| `Portal`        | Renders children into a DOM node outside the parent hierarchy                       |
| `FocusTrap`     | Keeps focus inside a subtree                                                        |
| `Modal`         | Dialog primitive composing `Portal`, `Backdrop`, and `FocusTrap`                    |
| `Popover`       | Anchored floating surface built on `Modal`                                          |
| `ThemeProvider` | Supplies the theme and global styles to the app                                     |

---

## Theme tokens

Components never hardcode colors or sizes - props resolve against scales on the `Theme` object:

| Group              | Scales                                                                                                                        |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Color              | `palette` (main/light/dark/contrastText per color) · `text` · `background` · `border` · `colorScheme`                         |
| Typography         | `typography` (variant map) · `fonts` · `fontSizes` · `fontWeights` · `lineHeights` · `letterSpacings`                         |
| Space & shape      | `space` · `sizes` · `radii` · `borderWidths` · `shadows`                                                                      |
| Layout             | `breakpoints` (xs/sm/md/lg/xl window classes) · `layout` (columns, margins, panels, top bar per class)                        |
| Component scales   | `avatar` (size steps) · `skeleton` (fill `base`, wave `highlight`) · `control` (`track` and `thumb` of a control that is off) |
| Layering & effects | `zOrder` (appBar/drawer/modal/snackbar/tooltip) · `blur` · `logoFilter` · `portraitBlend` · `portraitOpacity`                 |

Prop types are derived from your theme (`keyof Theme['text']`), so a token your registered themes add is accepted everywhere, with no declaration of its own. See [`design-system.md`](./design-system.md) for the full scale table and the palette rules.

---

## Theming

The theme belongs to you - the package only ships defaults. This section is the overview; the full guides are [`docs/theming.md`](./docs/theming.md) and [`docs/customization.md`](./docs/customization.md).

### One theme, yours

`ThemeProvider` provides one theme (`theme`) - the built-in `darkTheme` when you pass nothing - or all of your themes and a switch between them (`themes`, `useSwitchTheme`, `ThemeScript`; see [Several themes and a switch](./docs/theming.md#several-themes-and-a-switch)). `@gild-ui/core/theme` ships `lightTheme` and `darkTheme`, complete and neutral, for an app to set its brand on, and `baseTheme`, the structure with no color, on which `createTheme` asks for every color group.

```tsx
import { ThemeProvider } from '@gild-ui/react'
import { createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'

// Your themes - your brand on the neutral ones, gathered by `defineThemes`.
export const themes = defineThemes(
  {
    light: createTheme(lightTheme, { palette: { primary: { main: '#0a7a5a' } } }),
    dark: createTheme(darkTheme, { palette: { primary: { main: '#00ff88' } } }),
  },
  {}
)

// Once, in your setup module (which calls `setup()` as it loads, imported first in each entry): the
// theme server components read, which have no provider above them:
// `configure({ serverTheme: themes.dark })`.

// Every theme on the page, the visitor's choice shown before the first paint: `ThemeScript` in the
// head of the page, the provider around the app, and `useSwitchTheme()` to switch.
<ThemeScript names={['light', 'dark']} defaultTheme="system" />
<ThemeProvider themes={themes} defaultTheme="system">{app}</ThemeProvider>
const [name, setTheme] = useSwitchTheme() // setTheme('dark')
```

With no theme, `ThemeProvider` provides the built-in dark theme. Themes are not annotated with `Theme`: their own type is what the registration (below) hands to every component, and `Theme` is that registered type, so the annotation would read the theme it annotates.

`createTheme(base, overrides)` (exported from `@gild-ui/core/theme`) is the merge primitive: plain objects recurse, arrays (`shadows`, `fontSizes`) and functions replace wholesale, `undefined` values are ignored - keys are added or replaced, never removed.

### Breakpoints and layout

`theme.breakpoints` are Material 3's window classes, each a range from its start until the next:
`xs` 0-599px (compact, the base), `sm` 600-839 (medium), `md` 840-1199 (expanded), `lg`
1200-1599 (large), `xl` 1600+ (extra-large). Responsive props use them by name or position -
`p={{ xs: 2, md: 4 }}`, `p={[2, 3, 4]}` - and `cqSm`-style keys write container queries;
`theme.breakpoints.up('md')` and its siblings write queries for hand-written styles. Everything is
CSS, so pages work with JavaScript off. `theme.layout` holds the layout tokens per class (columns,
margins, gutters, side panels, top bar); `Grid` and `Flex` apply the column grid with
`layout` / `layout={{ lg: { columns: 16 } }}`, and apps place `AppBar`, `Sidebar` and `Drawer`
themselves. The full guide is the
[Breakpoints and layout](./docs/theming.md#breakpoints-and-layout) section of the theming guide.

### Component defaults

Components carry visible literal fallbacks (`size = 'md'`, `variant = 'outside'`, ...) resolved through `themeDefault(theme, key, fallback)` - so every default, including behavioral variants, is overridable via the optional `theme.defaults` map or the provider's `defaults` prop:

| Key                                          | Fallback                              | Drives                                 |
| -------------------------------------------- | ------------------------------------- | -------------------------------------- |
| `size` / `compactSize`                       | `'md'` / `'sm'`                       | sized components / dense table actions |
| `color`                                      | `'primary'`                           | accent controls                        |
| `textColor` / `accentTextColor`              | `'initial'` / `'primary'`             | body text / icons + input labels       |
| `bg` / `surfaceBg` / `inputBg`               | `'default'`/`'paper'`/`control.paper` | switch track / paper surfaces / inputs |
| `borderRadius` / `surfaceRadius`             | `'md'` / `'sq'`                       | grouped controls / surfaces            |
| `avatarSize` / `borderColor` / `borderWidth` | `'md'` / `'primary'` / `'thin'`       | avatars and rings                      |
| `iconSize`                                   | `'lg'`                                | Icon default glyph size (`theme.icon`) |
| `inputMinWidth`                              | `'12rem'`                             | least width of an input not full width |
| `buttonVariant` / `switchVariant`            | `'contained'` / `'outside'`           | Button / Switch visual variants        |
| `inputVariant`                               | `'default'`                           | TextInput, Select, NativeSelect frames |
| `avatarVariant` / `cardVariant`              | `'circular'` / `'paper'`              | Avatar shape / Card treatment          |
| `linkUnderline`                              | `'always'`                            | Link underline behavior                |
| `paginationVariant` / `paginationShape`      | `'text'` / `'circular'`               | Pagination items                       |

The built-in themes carry no `defaults` - the literals apply. A theme with entirely different size or palette keys stays valid by pointing the keys at its own tokens:

```tsx
<ThemeProvider defaults={{ size: 'compact', color: 'brand', switchVariant: 'inside' }}>
```

Two `defaults` objects with the same contents give the same theme, so an inline literal costs nothing per render: the provider derives one theme for each theme and `defaults` contents, and the engine declares its tokens once.

### Per-component customization (`theme.components`)

Customize one component for the whole app - default prop values, per-slot CSS, and new variant values - without wrapping or forking:

```tsx
import { createTheme, darkTheme, defineThemes } from '@gild-ui/core/theme'
import type { ThemeComponents } from '@gild-ui/react'

const brand = createTheme(darkTheme, { name: 'brand' })

// The components are set once for all your themes, and checked with `satisfies ThemeComponents`.
export const themes = defineThemes({ brand }, {
  Button: {
    // Buttons default to sm + rounded; explicit props and ButtonGroup still win.
    defaultProps: { size: 'sm', shape: 'rounded' },

    // Per-slot CSS merged after Button's own styles - the theme wins the cascade,
    // but per-instance props (m, p, width, ...) still beat the theme.
    styleOverrides: {
      root: ({ theme, ownerState }) => ({
        letterSpacing: theme.letterSpacings.wide,
        ...(ownerState.variant === 'contained' && { textTransform: 'none' }),
      }),
      label: { fontStyle: 'italic' },
    },

    // A new variant value - register the themes (below) and `variant="dashed"` typechecks:
    variants: [
      {
        props: { variant: 'dashed' },
        style: ({ theme }) => ({
          backgroundColor: 'transparent',
          border: `${theme.borderWidths.thin} dashed ${theme.border.primary}`,
        }),
      },
    ],
  },
} satisfies ThemeComponents)

// Needed once your themes add keys (a `brand` color, a size, component looks in `components`);
// a theme that only changes values needs none. `init` and `create` write it for you.
declare module '@gild-ui/core/theme' {
  interface Register {
    themes: typeof themes
  }
}
```

The rule is in [when the themes need a registration](./docs/theming.md#when-the-themes-need-a-registration).

Style callbacks receive `{ theme, ownerState }`, where `ownerState` is the styled root's **resolved** props (after group context, `defaultProps`, and `theme.defaults`). `defaultProps` sits in the standard precedence chain: explicit prop → group context → `defaultProps` → `theme.defaults.*` → the component's literal fallback.

Your own components can join the same mechanism: create their roots with this package's `styled(tag, { name: 'MyWidget', slot: 'root' })` and register the name by augmenting `ThemeComponents`. Zero-config themes pay nothing - the resolver bails out on the first check when `theme.components` is absent.

### Extending tokens

`Theme` is the theme your app registers, so a key your themes add - a palette color, a background, a size, a radius, a whole new scale - is typed for every component prop and for `useTheme()`, with no declaration of its own:

```tsx
const brandDark = createTheme(darkTheme, {
  palette: { brand: { main: '#00ff88', light: '#66ffb2', dark: '#00b25f', contrastText: '#000' } },
  background: { tertiary: '#101418' },
  elevations: { low: '0 1px 2px', mid: '0 2px 6px', high: '0 6px 18px' },
})
export const themes = defineThemes({ brandDark }, {})
// ...and the registration of `themes` (see Theming)

<ThemeProvider theme={themes.brandDark}>
  <Button color="brand" />
  <View bg="tertiary" />
</ThemeProvider>
```

A new object-valued key (a `PaletteEntry`) is supplied complete - components read `.main`/`.contrastText` at run time, and the types ask for every field. See [theming.md](./docs/theming.md#extending-the-type-system) for the scales `createTheme` opens and the one declaration still in use (breakpoint names).

---

## Adding a component

Scaffold with the skill - it reads the live `Typography` files and `design-system.md` so output matches the codebase:

```
/new_theme_component ComponentName
```

Then work through the checklist at the bottom of [`design-system.md`](./design-system.md).

---

## Release notes

What changed in each version is on [the releases page](https://gild-ui.soroush.design/react/releases/) and in [`release-notes/`](https://github.com/soroush-tech/gild-ui/tree/main/packages/react/release-notes), one file per version, which the package ships too:
`node_modules/@gild-ui/react/release-notes/`.
