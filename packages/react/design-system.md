# Design System

How the theme is built, how components are structured, and the conventions every component must follow.

---

## Stack

| Concern                   | Library                                                                                                                                                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| CSS-in-JS                 | UmberStyle: `@umber-style/styled` + `@umber-style/react` (internal only - re-exported by `styleEngine.ts` of `@gild-ui/react-core`, configured by the app with `configure` from `/engine`, in its `setup()`) |
| Theme tokens              | `styled-system` (space, layout, typography, flexbox, border, position)                                                                                                                                       |
| Custom prop→scale mapping | `styled-system` `system()`                                                                                                                                                                                   |
| Prop filtering            | `@styled-system/should-forward-prop`                                                                                                                                                                         |
| Component stories         | Storybook v11 (`@storybook/react-vite`)                                                                                                                                                                      |
| Theme augmentation        | native interfaces owned by `src/theme/themes.ts`, augmentable via `declare module '@gild-ui/core/theme'`                                                                                                     |

---

## Theme

`@gild-ui/core/theme` ships three themes: `baseTheme`, the structure with no color, and `lightTheme` and `darkTheme`, `baseTheme` with neutral colors (`src/theme/themes.ts` here types `darkTheme` as this package's `ThemeShape`, the theme of whatever has none). Their color values are raw hex literals: palettes belong to the consumer, who owns the brand color files and builds every brand theme with `createTheme(lightTheme, ...)` or `createTheme(darkTheme, ...)`, or every color with `createTheme(baseTheme, ...)` (this site's palettes and `light`/`dark` themes live in `apps/web/src/theme/`). Components must never hardcode colors - they read theme tokens only; the core's three theme files are the single place in the packages where hex values are allowed.

Rgba opacity is expressed via hex suffix - `#FFFFFFB3` = rgba(255,255,255,0.7). Never use `rgba()` strings directly.

### Theme scales

Each scale is a named, consumer-extensible interface (declared in `src/theme/themes.ts`); the `Theme` composition wraps them in `OpenScale<...>` mapped types so styled-system's Record-based constraint is satisfied while `keyof` keeps the literal keys.

| Scale                    | Key in Theme             | Interface                 | Prop type                       |
| ------------------------ | ------------------------ | ------------------------- | ------------------------------- |
| Defaults                 | `theme.defaults`         | `ThemeDefaults`           | - (component prop fallbacks)    |
| Palette                  | `theme.palette`          | `ThemePalette`            | `PaletteColor`                  |
| Text colors              | `theme.text`             | `ThemeText`               | `keyof Theme['text']`           |
| Backgrounds              | `theme.background`       | `ThemeBackground`         | `keyof Theme['background']`     |
| Borders                  | `theme.border`           | `ThemeBorder`             | `keyof Theme['border']`         |
| Space                    | `theme.space`            | `ThemeSpace`              | `keyof Theme['space']`          |
| Breakpoints              | `theme.breakpoints`      | `ThemeBreakpoints`        | responsive prop keys            |
| Layout                   | `theme.layout`           | `ThemeLayout`             | - (page layout per breakpoint)  |
| Sizes                    | `theme.sizes`            | `ThemeSizes`              | `keyof Theme['sizes']`          |
| Font sizes               | `theme.fontSizes`        | `number[]`                | index (number)                  |
| Font weights             | `theme.fontWeights`      | `ThemeFontWeights`        | `keyof Theme['fontWeights']`    |
| Line heights             | `theme.lineHeights`      | `ThemeLineHeights`        | `keyof Theme['lineHeights']`    |
| Letter spacings          | `theme.letterSpacings`   | `ThemeLetterSpacings`     | `keyof Theme['letterSpacings']` |
| Fonts                    | `theme.fonts`            | `ThemeFonts`              | `keyof Theme['fonts']`          |
| Radii                    | `theme.radii`            | `ThemeRadii`              | `keyof Theme['radii']`          |
| Typography               | `theme.typography`       | `ThemeTypographyVariants` | `TypographyVariant`             |
| Icon sizes               | `theme.icon`             | `ThemeIconSizes`          | `keyof Theme['icon']`           |
| Selection control tokens | `theme.selectionControl` | `ThemeSelectionControl`   | -                               |
| Shadow tokens            | `theme.shadow`           | `ThemeShadow`             | -                               |

### Theme augmentation

The entire type layer is declared natively - as plain exported interfaces owned by this package - in `src/theme/themes.ts`. `Theme` is this package's own type, not the engine's: the styling engine is an internal implementation detail (see `src/styleEngine.ts`) and is never part of the public type surface. `Theme` is the app's registered theme (`ThemeShape`, the built-in shape, when none is registered), so a key the app's themes add is typed with no declaration; what builds a theme (`createTheme`, `defineThemes`, `baseTheme`, a `components` callback's `theme`) is typed by `ThemeShape`, never `Theme`, which is computed from it. `declare module '@gild-ui/core/theme'` is the augmentation surface a library uses to add a theme key of its own (`ThemeShape`, or a scale interface) by declaration merging; it survives tsdown's chunked d.ts output the same way augmenting an external module used to (verified by `type-tests/augmentation.ts`).

```ts
import { type Theme } from '@gild-ui/core/theme'

type MyColorProp = keyof Theme['text'] // 'inherit' | 'initial' | 'primary' | ...
type MyBgProp = keyof Theme['background'] // 'backdrop' | 'modal' | 'primary' | ...
```

**Consumers of the published package** add keys in their themes, built with `createTheme(base, overrides)` and registered once (see the README's "Theming" section), and pass a finished theme to `ThemeProvider`'s `theme` prop; they declare nothing per key. `type-tests/augmentation.ts` (run by `pnpm test:types`) verifies this recipe against the real dist d.ts.

**The in-repo app must NOT augment scale interfaces with new keys** - the monorepo consumes package _source_, so a merged required key would fail the `ThemeShape` completeness check of `baseTheme` inside `src/theme/themes.ts`. The app only overrides values (`apps/web/src/theme/themes.ts` via `createTheme`).

**New scale interfaces must be declared natively in `src/theme/themes.ts`** (not inside a `declare module` block - this package owns them outright), so member identity stays stable across d.ts chunks.

### Per-component customization (`theme.components`)

Full consumer guide: [`docs/customization.md`](./docs/customization.md); theming overview: [`docs/theming.md`](./docs/theming.md).

The engine `styled` (in `packages/react-core/src/style/styled.ts`, exported from the root and from `@gild-ui/react/styled`) accepts `name`/`slot`/`systemProps` options. A named root reads `theme.components[name]` and appends the matching `styleOverrides[slot]` and `variants` after the component's own styles - but before `systemProps`, so per-instance props always win. Zero-config themes bail out on the first check.

Rules when converting a component:

- Pass `name` (the `ThemeComponents` key) on the root, and `slot` on named sub-elements (`label`, `icon`, ...). Slot names are public API - renaming one is a breaking change.
- Move the styled-system parsers (`space`, `layout`, ...) from the style arguments into the `systemProps` option so instance props keep beating theme overrides.
- Resolve `defaultProps` via `useDefaultProps(name)` in the wrapper, in the standard chain: explicit prop → group context → `defaultProps` → `theme.defaults.*` → literal fallback.
- Type the component's entry in `ThemeComponents` (`ComponentConfig<OwnerState, Slots>`) and, if it has variants, expose them via an augmentable interface (see `ButtonVariants`).

`Button` is the reference implementation; `Theme/Customization` in Storybook is the living contract.

**Every styled element is named** - every `styled(...)` call in the package carries a `name` (roots) or `name` + `slot` (sub-elements), including the layout primitives `View`/`Flex`/`Grid`. The full key/slot list is the `ThemeComponents` interface in `src/theme/themes.ts`, and `src/themeComponents.spec.tsx` locks each element's `styleOverrides` wiring. `pnpm audit:styled` regenerates `styled-audit.md` and reports any call that loses its `name` (`--check` exits non-zero); intentional omissions must carry `// audit-styled-ignore: <reason>` on the preceding line. Beware that an override on `View`/`Flex`/`Grid` cascades into the internals of every composed component - that reach is deliberate, so use those keys for app-wide policy only.

---

## Component Architecture

**Every component lives in its own folder** `packages/react/src/ComponentName/` with: `index.ts` (`export * from './ComponentName'`) · `ComponentName.tsx` · `README.md` · `ComponentName.mdx` · `ComponentName.stories.tsx` · `ComponentName.test.tsx`. Its props (`ComponentName.types.ts`) are in the same folder of `@gild-ui/react-core` (`packages/react-core/src/ComponentName/`), which `@gild-ui/react-native` and `@gild-ui/react-hybrid` share; so is the whole component when React Native renders the web's source (`Typography`, `View`, `Flex`, `FormControl`, `FormHelperText`, `NavTree`), and the folder here keeps its README, docs page, stories and an `index.ts` that re-exports it.

**Prop types** - derive from `Theme` (this package's own type, owned by `src/theme/themes.ts` - the styling engine is internal-only), never write manual unions:

- `color?: keyof Theme['text']`
- `bg?: keyof Theme['background']`
- Font/space scales → `keyof Theme['fontWeights']` etc.

**Custom props → theme scales** - wire through `system()` (from `@soroush.tech/styled-system`, re-exported by the package root) on a `styled` component. Key mappings:

- `color` → `scale: 'text'`
- `bg` → `scale: 'background'`

**Storybook options** - all option arrays live in `@gild-ui/react/utils/test/storiesOptions.ts` with `satisfies` constraints against `Theme`. Import from there in every story, never hardcode inline. When adding a new component, add its token arrays to `storiesOptions.ts`.

**Storybook argType rules:**

- Always use `controls.include` whitelist - never rely on autodiscovery
- Every prop in `controls.include` **must** have a matching `argType` entry - missing argTypes cause the control to silently disappear or leak raw props to the DOM. Verify the lists match before finishing a story.
- Do NOT use top-level `name:` in argTypes (breaks `controls.include` matching)
- Always add `table.category` - use: Content · Typography · Layout · Visual · Spacing · State · Progress · Behavior · Focus - make sure it matches the category; if unsure, suggest a name and verify before implementing.

**No hardcoded hex values in components** - all component colors read theme tokens; hex literals are allowed only inside the core's theme files (`baseTheme.ts`, `lightTheme.ts`, `darkTheme.ts`) and test/story fixtures. Rgba opacity uses the hex suffix pattern: `#FFFFFFB3`.

**`Typography` is the reference implementation** - follow its structure for every new component.

**To scaffold a new component** - use the `/new_theme_component` skill:

```
/new_theme_component Button
```

This reads the current Typography files and `design-system.md` before generating, so output always matches the live codebase. It creates all four required files and updates `storiesOptions.ts` if new token arrays are needed.

### 1. Prop interface

Extend the styled-system prop groups and declare custom props. Derive types from `Theme` - never write manual unions.

```ts
import { type Theme } from '@gild-ui/core/theme'

// Derive from Theme - stays in sync automatically
export type TextColorToken  = keyof Theme['text']
export type BackgroundToken = keyof Theme['background']

export interface MyComponentProps
  extends Omit<HTMLAttributes<HTMLElement>, 'color'>,
    SpaceProps,
    LayoutProps,
    // ... other styled-system groups
  {
    color?: TextColorToken       // resolves → theme.text
    bg?: BackgroundToken         // resolves → theme.background
    opacity?: number             // raw CSS, no scale
  }
```

Export prop types - Storybook's `storiesOptions.ts` will import and use them in `satisfies` constraints.

Every component that renders an element takes `style?: StyleOverride` and, when it has slots besides `root`, `slotProps?: SlotProps<NameSlot>` (both from `style/overrides.ts`; `NameSlot` is the union in `Name.types.ts`). Omit React's `style` from the HTML props it extends. `style` goes to the root styled element, and each slot's element takes `{...slotProps?.slot}`; the root merges `mergeOverrides(slotProps?.root, { style, className })`, so the `style` prop wins over `slotProps.root.style`. A component whose only slot is `root` takes no `slotProps` - `slotProps.root` would repeat what its `style`, `className`, `data-*` and `aria-*` already do on that element - and gives its root `style` and `className` - as `{...mergeOverrides({ style, className })}` in a source `@gild-ui/react-native` shares, whose `#overrides` types that record as an open one - with its `theme.components.Name.styleOverrides.root` unchanged. A component that renders no element of its own (a provider, a transition wrapper) takes neither. See [`docs/style.md`](./docs/style.md).

#### Where props go

Decided 2026-12-05. A component may draw more than one element: its **root** is the outermost box, and its **main element** is the one with the role, that the user works - the `<button>` of an `AccordionSummary`, the `<input>` of a `Checkbox` or a `TextInput`, the `<select>` of a `NativeSelect`, the `role="tab"` of a `Tab`, the `role="menu"` list of a `Menu`, the `role="status"` box of a `Snackbar`. In most components the two are one element.

| Prop                                                                                                               | Goes to             |
| ------------------------------------------------------------------------------------------------------------------ | ------------------- |
| `aria-*`, `data-*` (`data-testid` too), `id`, form attributes, event handlers, `ref` where the component takes one | the main element    |
| `style`, `className`, the style props (`m`, `width`, ...)                                                          | the root            |
| `slotProps.<slot>`                                                                                                 | that slot's element |

On a phone (`@gild-ui/react-native`, the native build of `@gild-ui/react-hybrid`) a view has no `data-*` props: `data-testid` is the element's `testID`, and the other `data-*` are its `dataSet`, which the web build of a React Native app writes back as `data-*` attributes and a native view ignores.

`slotProps` reaches the other side: `slotProps.root` puts attributes on a wrapper, `slotProps.input` a look on an inner element. A component that draws one element - its root is its main element, and nothing else - takes no `slotProps`. Assistive technology reads a name and a state from the element with the role, a form and a test need the real control, layout works on the outermost box only, and a `style` on a visually hidden native input does nothing. Two kinds keep their look on a box that is not the root's element by name: a frame-style field (`TextInput`, `NumberInput`, `Autocomplete`, `NativeSelect`) has its border on the root frame and a borderless input inside, so `style` and `className` stay on the frame; a `MenuItem` takes `style` on its row (its `root` slot), as the outer `entry` exists only with a submenu or a note. `splitAttributes` (`utils/splitAttributes.ts`) takes the `data-*` and `aria-*` out of a component's rest props for its main element; `describeMain` (`utils/test/describeMain.tsx`) tests it, and `themeComponents.spec.tsx` holds every component of the catalog to the rule.

### 2. Prop forwarding

Use `createShouldForwardProp` to prevent styled-system props from reaching the DOM:

```ts
const shouldForwardProp = createShouldForwardProp([
  ...props, // all styled-system props
  'myCustomProp', // any additional non-HTML props
])
```

### 3. Custom prop → theme scale

Wire props that don't have a built-in styled-system function through `system()`:

```ts
const colorSystem = system({
  color: { property: 'color', scale: 'text' },
  bg: { property: 'backgroundColor', scale: 'background' },
  opacity: { property: 'opacity' }, // no scale - raw CSS
})
```

The `scale` value must match a key in the `Theme` interface.

### 4. Styled base

```ts
const MyBase = styled('div', { shouldForwardProp })<MyComponentProps>(
  space,
  layout,
  colorSystem, // custom props before built-in typography so overrides work
  typography,
  flexbox,
  border,
  position,
  ({ customProp }) => (customProp ? {/* css */} : {})
)
```

### 5. Wrapper component

Use a wrapper when the rendered element needs to vary (e.g. `as` prop, variant mapping):

```ts
export function MyComponent({ as, ...rest }: MyComponentProps) {
  return <MyBase as={as} {...rest} />
}
```

---

## Files per Component

Every component lives in its own folder under `@gild-ui/react/`. The folder contains six files plus a barrel index:

```
@gild-ui/react/
  ComponentName/
    index.ts               ← export * from './ComponentName'
    ComponentName.tsx      ← component + exported prop types
    README.md              ← prop reference documentation
    ComponentName.mdx      ← the docs-site page for this component
    ComponentName.stories.tsx ← Storybook stories
    ComponentName.test.tsx ← unit tests
```

The `index.ts` barrel means all existing imports (`import { X } from '@gild-ui/react/ComponentName'`) continue to work without changes - Node/TypeScript resolves the folder to its `index.ts` automatically.

Inside the package, a file names another by `./x` or `../x`, and by `#src/...` once it climbs further
(`import { styled } from '#src/style/styled'`, never `'../../style/styled'`). `#src/*` is an entry of
`imports` in `package.json`, not a `paths` entry, because the other platform packages compile these
sources with their own `tsconfig.json`: the `imports` skill.

### `README.md`

Documents every prop the component accepts. Rules:

- Color tables show palette source names only - `kineticGreen[500]`, not `#00FF41`
- Keep in sync with actual values in `themes.ts` - the README is the source of truth for consumers
- Include all styled-system prop groups the component supports

### `ComponentName.mdx`

The component's page on gild-ui.soroush.design, owned by the component rather than the docs
app. The element map is injected, so the file imports nothing:

```mdx
# ComponentName

<Readme of="ComponentName" part="intro" />

<StoryDemo of="ComponentName/StoryExport" />
```

`<Readme of part>` renders a section of the sibling README (`intro` / `api` / `examples`);
`<StoryDemo of>` renders a registered story demo (see `apps/docs/src/demos/registry.ts`).
The page is **required** - the docs route renders it and nothing else, so a component
without one fails `nav.test.ts` and the docs prerender.

### `ComponentName.stories.tsx`

Import all option arrays from `@gild-ui/react/test/utils/storiesOptions.ts`. Never hardcode arrays inline in a story file.

```ts
import {
  textColorTokens,
  backgroundTokens,
  spaceTokens,
  fontWeightTokens,
  // ... others as needed
} from '@gild-ui/react/utils/test/storiesOptions'
```

ArgType categories - use exactly these names for consistency across all components:

| Category       | What goes here                                                                                                                                             |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Content**    | `children` and content-related props - `src`, `srcSet`, `alt`, `href`, `placeholder`, `count`, `fallback`, `title`                                         |
| **Typography** | `variant`, `fontFamily`, `fontSize`, `fontWeight`, `fontStyle`, `lineHeight`, `letterSpacing`                                                              |
| **Layout**     | Sizing, alignment, and flow - `size`, `fullWidth`, `align`, `orientation`, `as`, `noWrap`, `gutterBottom`, `display`, `overflow`, grid/flex props          |
| **Visual**     | Visual style tokens - `color`, `bg`, `textColor`, `opacity`, `variant`, `elevation`, `borderRadius`, `shape`, `thickness`                                  |
| **Spacing**    | `m`, `p` (and directional variants if exposed)                                                                                                             |
| **State**      | Control state flags - `checked`, `disabled`, `error`, `required`, `readOnly`, `indeterminate`                                                              |
| **Progress**   | Progress values - `value`, `min`, `max`, `valueBuffer`                                                                                                     |
| **Behavior**   | Interaction and mount behavior - `shouldKeepMounted`, `shouldLockScroll`, `shouldUsePortal`, `isEnabled`, `container`, `page`, `multiple`, event callbacks |
| **Focus**      | Focus-management toggles - `shouldAutoFocus`, `shouldTrapFocus`, `shouldEnforceFocus`, `shouldRestoreFocus`                                                |

Rules:

- Always use `controls.include` whitelist - autodiscovery surfaces every HTML attribute
- Do **not** use top-level `name:` in an argType - it renames the arg key and breaks `controls.include` matching
- `table.name` inside the `table:` object is safe - only affects autodocs display

### The component's catalog entry

The component's entry in `@gild-ui/react/catalog` - what a tool needs to place and
write it: what a fresh one is, its looks, the props a picker offers and their theme scales, how its
node props are written. It is platform-neutral data, so it lives in `@gild-ui/core`
(`packages/core/src/catalog/entries/ComponentName.ts`, registered in `sources.ts` there), not beside
the component. The stories read their `args` from its `example` and their option lists from its
`*Values` arrays. See [`docs/catalog.md`](./docs/catalog.md).

### `ComponentName.test.tsx`

Minimum coverage:

- Children render correctly
- Each custom prop applies the expected CSS
- HTML attribute passthrough (`className`, `data-*`, `aria-*`, `onClick`), each on the element the rule in "Where props go" names: a component whose main element is not its root uses `describeMain` (`utils/test/describeMain.tsx`)
- `style` (an entry, and a list with `false`) and `slotProps` for every slot: its entry, class name and attributes land on the slot's element, and on the root `style` wins over `slotProps.root.style`. A component whose only slot is `root` takes no `slotProps`: the cases of `rootCases` (`utils/test/rootCases.ts`), run with an `it.each` in the test file, hold that its own `style`, `className`, `data-*` and `aria-*` land on the root
- Variant → element mapping (if applicable)

---

## Running Storybook

Two Storybooks render these same story files, for two different jobs.

|         | Config                      | Themes                     | Run                                              |
| ------- | --------------------------- | -------------------------- | ------------------------------------------------ |
| Package | `packages/react/.storybook` | `lightTheme` / `darkTheme` | `pnpm storybook` from this directory (port 6007) |
| Site    | `apps/web/.storybook`       | brand `light`/`dark`       | `pnpm storybook` from the repo root (port 6006)  |

The package Storybook is the consumer's-eye view: the shipped `lightTheme` and `darkTheme` (the toolbar's Theme switch, dark by default; the story frame is painted in the theme's `background.default`), the package's own `globalStyles` reset, and no webfonts - so text falls back to the generic stack in `theme.fonts`, exactly as it does for a consumer who hasn't loaded them. Demo images resolve from `.storybook/public/`. It runs no brand code, so it stays usable if the app is broken or absent.

The site Storybook globs these files too and decorates them with the brand themes and fonts.

Story play functions and a11y checks run in both: `pnpm test:storybook` here (the `storybook` and `storybook-light` projects in `vitest.config.ts`, every story in `darkTheme` and again in `lightTheme`), and in the app's own `storybook` project against the brand themes.

---

## Storybook Options (`@gild-ui/react/utils/test/storiesOptions.ts`)

For props shared across components (`bg`, `opacity`, `p`, `m`, all border props, etc.), `@gild-ui/react/utils/test/storiesArgs.ts` exports pre-built argType objects - import and spread directly into `argTypes` instead of composing from option arrays.

Single source of truth for all option arrays used in Storybook stories. Add new arrays here when building new components. Each array uses `satisfies` to stay in sync with the Theme type - TypeScript will error if a key is missing or misspelled.

```ts
// Adding a new token array:
export const radiiTokens = ['sm', 'md', 'lg'] satisfies (keyof Theme['radii'])[]
```

Import the relevant prop types from the component file to constrain component-specific arrays:

```ts
import type { BackgroundToken, TextColorToken } from '@gild-ui/react/Typography'

export const backgroundTokens = [...] satisfies BackgroundToken[]
```

---

## Class names

There is no compiler plugin. The engine names every class `gild-<labels>-<hash>`: `gild` is the style cache key, and the labels come from a styled root's `name` and `slot` options. A prefix shared by every class is expected - do not mistake it for a naming collision.

---

## Quick Checklist - New Component

Use `/new_theme_component ComponentName` to scaffold all files automatically.

- [ ] `ComponentName/index.ts` - `export * from './ComponentName'`
- [ ] `ComponentName/ComponentName.tsx` - styled base + wrapper, `shouldForwardProp`, `system()` for custom scales
- [ ] Prop types derived from `Theme` (`keyof Theme['scaleName']`), not manual unions
- [ ] Custom prop types exported for use in `storiesOptions.ts`
- [ ] `ComponentName/README.md` - all props documented, no hex codes
- [ ] `ComponentName/ComponentName.mdx` - the docs-site page (heading + `<Readme part="intro" />` + demos or examples)
- [ ] `ComponentName/ComponentName.stories.tsx` - imports from `storiesArgs` (shared props) or `storiesOptions` (component-specific), `controls.include` whitelist, argType categories
- [ ] New token arrays added to `@gild-ui/react/utils/test/storiesOptions.ts` with `satisfies`
- [ ] `ComponentName/ComponentName.test.tsx` - prop→CSS, element mapping, HTML passthrough
- [ ] `packages/core/src/catalog/entries/ComponentName.ts` - the catalog entry, registered in `sources.ts` there; the stories' `args` read from it
- [ ] No hardcoded hex values in the component - colors read theme tokens only
