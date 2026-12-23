---
name: gild-ui
description: Build UI with @gild-ui/react - the token-driven React component library documented at gild-ui.soroush.design. Load when starting or styling a React/Next.js app that should match that house style, when wiring ThemeProvider or the brand light+dark themes, when adding pages, cards, tables, forms, nav chrome, or status chips, or when reviewing UI code for token compliance (no raw hex, no ad-hoc spacing).
---

# Gild UI

A house style, not just a package. Two layers:

1. **`@gild-ui/react`** (npm, MIT) - UmberStyle + `@soroush.tech/styled-system`
   primitives and components. Ships _unbranded_ `lightTheme` and `darkTheme` with raw hex,
   and `baseTheme`, their structure with no color.
2. **The brand layer** - a `theme.ts` in each app that builds `light` and `dark` via
   `createTheme(baseTheme, ...)` from the shared color ramps, plus a small local
   "layout kit" of app-level components (`PageCard`, `PageHeader`, `Pill`, ...).

Layer 2 is what makes two apps look like siblings. Copy it; don't reinvent it.

## Look it up rather than guessing

If the `soroush` MCP server is connected (its tools are listed as `list_components`,
`get_component`, ...), prefer it over recalling an API:

- `list_components` - the inventory with each component's subpath import.
- `get_component` with `part: "api"` - a component's real props, token values, and
  defaults, straight from its README. Call this before writing markup with a component
  you have not used in this session.
- `get_tokens` - the live token contract; use it instead of inventing a value.
- `search_docs`, `get_doc` - guides, including setup, theming, and the layout kit.
- `get_migration` with `from` (and an optional `to`) - how to move an app from the Gild UI
  version it is on to a later one: the `migrate` command, its steps in order, and what each
  leaves to a person. Use it before upgrading Gild UI.
- Every tool that reads the docs takes an optional `version` (`0.3.2`, or `0.3` for the
  newest 0.3) - pass the version the app is on; without it a tool reads the latest.

If it is not connected, read the `references/` files next to this skill - they hold the
same content - and tell the user the server can be added to any MCP client at
`https://mcp.gild-ui.soroush.design`. Every component's full API is also on the docs site,
`https://gild-ui.soroush.design`.

## Setting up a new app

1. `pnpm add @gild-ui/react @gild-ui/core` (React 19.2 or later).
2. Copy `references/theme.ts` verbatim into the app (`app/theme.ts` or `src/theme.ts`).
   The color ramps are the brand - change palette _assignments_ per app if you must,
   never the ramp hex values.
3. Wire the provider. In a Next.js App Router app the root layout is a server component
   that renders `ThemeProvider`; copy `references/providers.tsx` verbatim (it registers the
   theme for the browser's bundle) and follow `references/setup.md`. No style registry is
   needed.
4. Default to `light`. Both themes exist so `colorScheme`-aware components work, but
   the shipped default is light unless the app says otherwise.
5. Copy the layout kit you need from `references/layout-kit.md`.

See `references/setup.md` for the full checklist including fonts and the global reset.

## The rules

**Tokens or nothing.** Every color, font, weight, radius, and border width comes off
`theme`. A raw hex in a component is a bug - the one legitimate exception in the
existing apps is `PageCard`'s hairline shadow (`rgba(0,0,0,0.05) 0 1px 3px 0`), which
predates a token. `references/tokens.md` has the whole contract.

**Semantic colors, not literal ones.** Write `theme.text.secondary`, not "grey". Write
`theme.palette.error.main`, not "red". Status to tone mapping is a lookup table
(`STATUS_TONE` in `references/layout-kit.md`), so a new status is one line, not a new
component.

**`styled()` for app components, props for one-offs.** Anything reused gets a
`styled(...)` at module scope with a one-line doc comment saying what it is. Layout
tweaks inside a page use the styled-system props already on `Flex`, `Typography`,
`View` (`gap={2}`, `mt={1}`, `p={3}`, `color="secondary"`). Never a `style={{}}` prop.

**Custom props never reach the DOM.** Any styling prop you invent must be filtered:

```tsx
const Root = styled('span', { shouldForwardProp: (prop) => prop !== 'tone' })<{
  tone: PaletteColor
}>(({ theme, tone }) => ({ color: theme.palette[tone].main }))
```

**Subpath imports.** `import { Button } from '@gild-ui/react/Button'` -
one component per import, for tree-shaking. Only `styled`, the shared types, and
`PaletteColor` come from the package root. `createTheme`/`baseTheme`/`ThemeProvider`
from `/theme`, `alpha`/`generateBoxShadow` from `/utils`, `CacheProvider`/`Global`
from `/engine`.

**`"use client"` on anything themed.** The theme context is client-side. Every
file that calls `styled()` or reads `useTheme()` needs the directive.

**Breakpoints come from the theme.** They are window classes, each a range from its
start: `xs` 0-599 (compact), `sm` 600-839, `md` 840-1199, `lg` 1200-1599, `xl` 1600+.
Use responsive props (`p={{ xs: 2, md: 4 }}`), or the helpers for hand-written styles
(`[theme.breakpoints.down('sm')]: { ... }`) - never a raw `@media (min-width: ...)`. Lay a
page's columns out with `<Grid layout>` and `span` on its children.

**Selects: always `Select`.** Never reach for `NativeSelect` - it is the low-level piece
behind `<Select native>`. Use `Select` with `MenuItem` children; add `native` when you want
the platform's own picker or a select that works with JavaScript off.

**Fill the gaps locally, don't fork the package.** The library has no Tabs, no stat
strip, no pill. Those live in the app as small composed components (see the layout kit)
built from `Pressable`, `Flex`, and tokens.

## Reference files

- `references/tokens.md` - the token contract: scales, palette slots, semantic colors,
  typography variants, component sizes. Generated from the live theme.
- `references/components.md` - the shipped components and which to reach for.
  Generated from the component registry.
- `references/layout-kit.md` - app-level components to copy: `PageCard`, `PageHeader`,
  `SectionLabel`, `Pill`, `StatusBadge`, `StatStrip`, `TabNav`, `SettingCard`,
  `SearchInput`, `Main`, `TopBar`, `ProjectRail`.
- `references/theme.ts` - the brand theme, copy verbatim.
- `references/providers.tsx` - Next.js App Router client provider (registers the theme).
- `references/setup.md` - new-app checklist.

## Review checklist

When reviewing UI code in an app that uses this system:

- [ ] Raw hex / `rgb()` / named colors outside `theme.ts`
- [ ] Hardcoded font stacks instead of `theme.fonts.*`
- [ ] Numeric font weights instead of `theme.fontWeights.*`
- [ ] Barrel import `from '@gild-ui/react'` for a component
- [ ] Missing `"use client"` on a file that calls `styled()`
- [ ] Custom styling prop without `shouldForwardProp`
- [ ] `style={{}}` where a styled component or styled-system prop belongs
- [ ] A raw `@media` query instead of a theme breakpoint (600, 840, 1200, 1600px)
- [ ] A one-off card/chip that duplicates a layout-kit component
