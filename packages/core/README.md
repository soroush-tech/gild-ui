# @gild-ui/core

[![npm version](https://img.shields.io/npm/v/@gild-ui/core.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/core)
[![coverage](https://codecov.io/gh/soroush-tech/gild-ui/branch/main/graph/badge.svg?flag=core)](https://app.codecov.io/gh/soroush-tech/gild-ui?flags%5B0%5D=core)
[![license](https://img.shields.io/npm/l/@gild-ui/core.svg?cacheSeconds=86400)](./LICENSE)

What every platform of the Gild UI family shares and that needs no framework. The React,
React Native and Vue libraries build on it, and an app installs it to write its own theme with
`createTheme` and `defineThemes`. It holds the theme
(the tokens, `lightTheme`, `darkTheme`, `baseTheme`, `createTheme`), the breakpoint and container-query helpers, the pure
utilities, and the component catalog.

```sh
npm i @gild-ui/core
```

Its one dependency is `@umber-style/core`, the styling engine's core, which knows no framework: the
base theme marks the parts that are not CSS values with its `asIs()` and `defineTheme`, so the theme
carries `$modes` as plain data. It imports no React, React Native, Vue, DOM API or framework binding
of the engine, and a test fails when it does.

## The theme

One theme, read by every platform: the token scales (`palette`, `space`, `radii`, `typography`,
`breakpoints`, `transitions`, ...), the shipped themes, `createTheme`, the `Theme` types and the
component defaults. It imports no framework: a platform library composes its own `Theme` on top of
this one.

Three themes ship, hex values inlined:

- `lightTheme` and `darkTheme` - complete and neutral: grey `default`, `primary` and `secondary`,
  and colored only where grey cannot speak (`success`, `error`, `info`, `warning`). Every text pair
  holds 4.5:1, and the focus line, a checked control (its palette color's `main`, a Switch's `light`
  thumb on its `dark` track) and an unchecked one
  (`control.track`, a Switch's thumb on it) 3:1, which a test holds for both. An
  app that sets no colors looks unbranded; an app sets its brand on one of them, any part.
- `baseTheme` - the structure of both, with no color: space, sizes, breakpoints, layout,
  typography, fonts, radii, border widths, transitions, the stacking order and `defaults` (the
  default radius of a rounded control is `md`). `createTheme(baseTheme, ...)` asks for every color
  group in full (`colorScheme`, `palette`, `background`, `text`, `border`, `skeleton`, `control`,
  `shadow`, `shadows`, `logoFilter`, `portraitBlend`), and names one left out.

```ts
import { baseTheme, createTheme, lightTheme } from '@gild-ui/core/theme'

const brand = createTheme(lightTheme, { palette: { primary: { main: '#0a7' } } })
brand.palette.primary.main // '#0a7'
brand.breakpoints.up('md') // '@media (width >= 840px)'

// Every color yours: a group left out is a type error that names it.
const own = createTheme(baseTheme, { colorScheme: 'light', palette, background, text /* ... */ })
```

`createTheme` deep-merges a sparse override onto a base theme, keeps arrays and functions whole,
never mutates its arguments, and returns the base's own type, so a platform's extended theme comes
back as itself. `themeDefault(theme, key, fallback)` reads a component default the theme may
override, and `spacing(units)` steps the 8px unit.

`Theme` is the app's theme: the themes it registers once,
`declare module '@gild-ui/core/theme' { interface Register { themes: typeof themes } }`, with every
key they add, so a token a theme adds reaches each platform's components with no declaration of its
own; the built-in shape, the tokens Gild UI knows, while the app registers none. What builds a theme
(`createTheme`, `defineThemes`, `lightTheme`, `darkTheme`) is typed by that shape, which an app
never names; `baseTheme` by that shape without its colors. The
scale interfaces stay open to declaration merging, for a library that adds a theme key of its own.

## Breakpoints

`@gild-ui/core/breakpoints` holds the helpers behind `theme.breakpoints`:
`createMediaHelpers` and `createContainerQueries` return `up`, `down`, `only`, `between` and `not`
as range-syntax `@media` or `@container` rules, and `withBreakpointHelpers` attaches them to a
scale. They are pure string functions; `@soroush.tech/styled-system` has a copy of its own.

## Utilities

`@gild-ui/core/utils` holds pure helpers: `clamp`, `alpha`, `luminance`, `contrastRatio`,
`generateBoxShadow`, `getAnchorRel`, `getShapeRadius`, `getSurfaceRadius` and the step arithmetic
of `precision`. `contrastRatio(foreground, background)` is the WCAG 2.x ratio of two hex colors,
a `#RRGGBBAA` foreground painted over the background first, for a test that holds a theme's pairs
to 4.5:1 and 3:1.

## The catalog

Every component as data, for tools that place and write components rather than render them: a
design tool's palette, a page's source writer, a generator. It loads in plain Node and survives
`JSON.stringify` unchanged.

```ts
import { catalog } from '@gild-ui/core/catalog'

catalog.components.Select.subpath // 'Select'
catalog.components.Select.example // { component: 'Select', props: { placeholder: ... }, children: [...] }
catalog.components.Select.options.color // { scale: 'palette', default: 'primary' }
catalog.styleScales.p // 'space'
```

| Field         | What it is                                                                                   |
| ------------- | -------------------------------------------------------------------------------------------- |
| `categories`  | The docs' categories, in their order, each with its components.                              |
| `styleScales` | Each style prop that reads a theme scale, and that scale: `p` to `space`, `color` to `text`. |
| `components`  | One entry per component, keyed by its export name.                                           |

An entry has the `name`, the `subpath` a platform library serves it from, its `category`, a
`summary`, whether a palette offers it (`isPlaceable`), its `example` and `variants` as nodes, the
`options` a picker offers, how its node props are written (`content`), a `twoWay` prop and its
`domEvents` when it has them, and the `preview` room its picture needs.

A node is `{ component, props, children }`, its children more nodes or text - the shape a tool
writes into source: `{ component: 'MenuItem', props: { value: 'web' }, children: ['Web'] }` is
`<MenuItem value="web">Web</MenuItem>`.

### What a platform adds

An entry says where a component lives inside a platform library, not which package. The platform's
library re-exports the catalog and adds its own facts. The React component library adds `module`:

```ts
import { catalog } from '@gild-ui/react/catalog'

catalog.components.Select.module // '@gild-ui/react/Select'
```

### The entries

`@gild-ui/core/catalog/entries` exports each component's entry as it is written
(`selectCatalog`) and the lists of values its props take (`selectVariantValues`), for the stories and
demos of a platform library, which read their option lists from the same arrays so that a story and
the catalog cannot disagree.

### Adding a component

Write `src/catalog/entries/ComponentName.ts` with `defineCatalogEntry`, and register it in
`src/catalog/sources.ts` with the subpath it is imported from and, for a member of a family, its
family. The tests hold the catalog to the docs: every component the docs list has an entry, every
entry is listed, every example names components the catalog has.

## Release notes

What changed in each version is in [`release-notes/`](https://github.com/soroush-tech/gild-ui/tree/main/packages/core/release-notes), one file per version, which the package ships too:
`node_modules/@gild-ui/core/release-notes/`.

## License

MIT
