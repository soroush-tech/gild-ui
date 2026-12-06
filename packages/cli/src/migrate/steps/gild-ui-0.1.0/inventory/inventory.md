# Inventory: @soroush.tech/design-system 2.2.0 -> Gild UI 0.1.0

Input of the first `migrate` step (issue #171). Everything below was produced by scripts in `scripts/` (TypeScript compiler API over the published 2.2.0 `.d.mts` and the HEAD sources, a TypeScript module loader for the catalogs and `baseTheme`, an AST scan of the 2.2.0 consumers); nothing was read from the working tree.

- OLD side: tag `@soroush.tech/design-system@2.2.0` and the npm tarballs `@soroush.tech/design-system@2.2.0`, `@soroush.tech/markdown@1.3.0` (the latest markdown tag; the 2.2.0-era markdown), `@soroush.tech/hooks` (private, source only, version 0.1.0), `@soroush.tech/styled-system` 6.0.1/6.0.2/6.0.3.
- NEW side: `git show HEAD` of `feat/umber-style` (452a8475): `packages/core`, `react`, `react-hooks`, `react-markdown` at 0.1.0, written with the NEW names (`@gild-ui/core`, `@gild-ui/react`, `@gild-ui/hooks`, `@gild-ui/react-markdown`). The style-prop package is `@soroush.tech/styled-system` on both sides (`^6.0.1` -> `^6.0.3`; export names identical; 6.0.2 swapped its `@emotion/is-prop-valid` peer for `@umber-style/is-prop-valid`).
- Item ids: `IMP-` imports, `EXP-` exports, `CMP-` components, `THM-` theme, `STY-` styling, `SSR` is part of `STY-`, `DEP-` dependencies, `OUT-` rendered output. `mechanical` = the step edits it; `manual` = the step reports file:line and the user acts. `message` (the **Message:** line) is what a person reads in the checklist for the item; the rest is the inventory's own notes. Items marked report-only are `manual` items the step can only list (no source edit exists).

## 1. Summary

| Area                 | mechanical | manual | of which report-only |
| -------------------- | ---------: | -----: | -------------------: |
| imports              |         19 |      2 |                    0 |
| exports              |          0 |      5 |                    0 |
| components           |          2 |      9 |                    1 |
| theme                |          5 |     11 |                    0 |
| styling              |          1 |     10 |                    1 |
| ssr                  |          1 |      3 |                    0 |
| dependencies         |          6 |      4 |                    0 |
| output               |          0 |      8 |                    8 |
| **total (86 items)** |     **34** | **52** |               **10** |

What the numbers say, in short:

- **Components did not change their API.** 121 component functions compared (106 design-system + 15 markdown; the new side has 110 + 15, the 4 extra are new sub-components; every old component exists on the same subpath, except ThemeProvider and LayoutProvider, which moved with their entries, and StylesConsumer, which is removed (EXP-005)). Own props: 0 removed, 0 renamed, 0 added, 0 changed value sets, 0 changed optionality (only the `as` prop of Flex, Grid, Quote, TableContainer and View is now declared by the engine instead of by the package: same accepted values). Defaults: the catalog of 93 components is identical option by option (values, defaults, scales, content, two-way, events, variants, examples), and the 401 comparable source files differ in 0 default values of any component. Only type _names_ moved (`keyof ButtonVariants` -> `ButtonVariant`, `keyof ThemePalette` -> `ThemeColor`, `keyof ThemeSizes` -> `ThemeSize`): same literal sets on the built-in theme.
- **Imports are the bulk of the work, and almost all mechanical:** 79 old import paths, 837 (path, name) pairs: 470 kept at the same relative path under the new package name, 360 moved to another path, 0 renamed, 6 removed (all types).
- **The theme moved its component looks.** `createTheme` is tokens-only; `components` go to `defineThemes(themes, components)`, which is also what makes the typing of `color="brand"` / `variant="pill"` work through `Register`. `baseTheme` is the structure of every theme with no color, and the complete dark theme it was is `darkTheme` (THM-013); `lightTheme` is new.
- **The styling engine change is where the manual work and the risk are:** SSR setup (registry / `@emotion/server` -> nothing / `styleServer` of `@gild-ui/react/server`), theme tokens becoming CSS variables (string math on tokens breaks), `css` and `keyframes` semantics, Emotion-specific selectors in tests, the `css` prop.
- **React 19.2.8 is now the minimum** (peers were `^18 || ^19`).

## 2. Import paths and exported names

Full per-name table: `imports.json` (every old path, every name, value/type, status, target path, rule id) and `imports.md` (the same, human). Below, one row per path or family.

| Old path (2.2.0)                                     | New path                                                                                                                                                    | Values                             | Types                              | Notes                                                                           |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------- |
| `@soroush.tech/design-system/<Component>` (62 paths) | `@gild-ui/react/<Component>`                                                                                                                                | 113 (all kept)                     | 290 (all kept)                     | mechanical (IMP-COMP); the new paths only add names                             |
| @soroush.tech/design-system                          | `@soroush.tech/styled-system` (233), `@gild-ui/react` (4), `@soroush.tech/styled-system/should-forward-prop` (2), `@gild-ui/core/theme` (2), removed (1)    | 112 (3 kept, 109 moved, 0 removed) | 130 (1 kept, 128 moved, 1 removed) | the old root re-exported all of styled-system (IMP-ROOT-SS/-SP/-STYLING/-TYPES) |
| @soroush.tech/design-system/theme                    | `@gild-ui/core/theme` (70), `@gild-ui/react` (9), `@gild-ui/react/<Component>` for the 37 `*OwnerState` types, `@gild-ui/core/breakpoints` (2), removed (5) | 31 (0 kept, 31 moved, 0 removed)   | 84 (0 kept, 79 moved, 5 removed)   | the pure tokens and the React provider/hooks are split (IMP-THEME-*)            |
| @soroush.tech/design-system/style                    | `@gild-ui/react`                                                                                                                                            | 3 (0 kept, 3 moved, 0 removed)     | 2 (0 kept, 2 moved, 0 removed)     | IMP-STYLE                                                                       |
| @soroush.tech/design-system/engine                   | `@gild-ui/react/engine` (4), `@gild-ui/react` (`Global`)                                                                                                    | 5 (4 kept, 1 moved, 0 removed)     | 0 (0 kept, 0 moved, 0 removed)     | IMP-ENGINE, IMP-ENGINE-GLOBAL                                                   |
| @soroush.tech/design-system/utils                    | `@gild-ui/core/utils`                                                                                                                                       | 4 (0 kept, 4 moved, 0 removed)     | 0 (0 kept, 0 moved, 0 removed)     | IMP-UTILS                                                                       |
| @soroush.tech/design-system/testing                  | `@gild-ui/react/testing`                                                                                                                                    | 1 (1 kept, 0 moved, 0 removed)     | 0 (0 kept, 0 moved, 0 removed)     | IMP-TESTING                                                                     |
| @soroush.tech/design-system/catalog                  | `@gild-ui/react/catalog` (also `@gild-ui/core/catalog`)                                                                                                     | 1 (1 kept, 0 moved, 0 removed)     | 9 (9 kept, 0 moved, 0 removed)     | IMP-CATALOG; each entry gains `slots`, `ownerState`; `module` value changes     |
| @soroush.tech/markdown ...                           | `@gild-ui/react-markdown` (same subpaths)                                                                                                                   | 22 (22 kept, 0 moved, 0 removed)   | 23 (23 kept, 0 moved, 0 removed)   | IMP-MD; all names kept                                                          |
| @soroush.tech/markdown/MarkdownContext               | `@gild-ui/react-markdown` (root)                                                                                                                            | 2 (0 kept, 2 moved, 0 removed)     | 2 (0 kept, 2 moved, 0 removed)     | only reachable through the `./*` wildcard in 1.3.0 (IMP-MD-CONTEXT)             |
| @soroush.tech/hooks/useCopyToClipboard               | `@gild-ui/hooks/useCopyToClipboard`                                                                                                                         | 2 (2 kept, 0 moved, 0 removed)     | 1 (1 kept, 0 moved, 0 removed)     | private package, never published (IMP-HOOKS)                                    |

Removed names (the only 7 of 837): `ThemeCustomizationOptions`, `ComponentStyle`, `ComponentVariant`, `CardSlotIconProps`, `CardSlotTypographyProps`, `TabsVariants`, `StylesConsumer` (EXP-001..005). No name was **renamed**: a search for same-named or near-named replacements (checker over every new entry) found none; `TabsVariants` has a successor in concept only (`TabsVariant`, a union, no augmentation).

Added (new names with no old counterpart), by group - not a migration concern, listed so the diff is complete:

- Per component entry: `<Name>OwnerState`, `<Name>Slot`, `<Name>ThemeConfig` (227 names over 61 entries), plus `useHoldRepeat`/`UseHoldRepeatOptions` (NumberInput), `useAutoHide`/`UseAutoHideParams` (Snackbar).
- `@gild-ui/core/theme` (14): `defineThemes`, `Register`, `ThemeColor`, `ThemeSize`, `ThemeSpaceKey`, `ThemeBreakpoint`, `ThemeTypography`, `VariantOf`, `ThemeFor`, `LooksOf`, `SpaceUnits`, `spacing`, `InputVariantKey`, `TextTransform`.
- `@gild-ui/react` root: `useMediaQuery`, `alpha`, `negate`, `useStyleValue`, `LiveValue`; and each name of the styling system as its own entry (`/ThemeProvider`, `/useTheme`, `/styled`, `/css`, `/keyframes`, `/Global`, ...).
- `@gild-ui/core/utils`: `deepMerge`, `getAnchorRel`, `getShapeRadius`, `getSurfaceRadius`, `getDecimalPrecision`, `roundToPrecision`, `addExact`, `snapToStep`, `Shape`; `@gild-ui/core/breakpoints` (the pure query helpers); `@gild-ui/core/catalog` (+ `/entries`).
- `@gild-ui/hooks`: `useControlled`, `useDebounce`, `useDebouncedCallback`, `useEventCallback`, `useMergedRefs`.

## 3. Components: props, values, defaults, behaviour

**Props.** For all 121 component functions present on both sides the own props are identical in name, optionality and literal value set. The components flagged by the raw diff differ in _type text only_:

`Button`, `ButtonGroup`, `Card`, `DrawerToggle`, `Fab`, `FabMenuItem`, `Icon`, `NativeSelect`, `Select`, `SidebarItem`, `TableSortLabel`, `TabList`, `Tabs`, `ThemeProvider`, `StylesConsumer`, `ToggleButton`, `ToggleButtonGroup` - the old prop was `keyof ButtonVariants | keyof ThemePalette | keyof ThemeSizes | keyof TabsVariants | <icon-name union>` and is `ButtonVariant`, `ThemeColor`, `ThemeSize`, `TabsVariant`, `IconName`-like aliases now; the resolved literal sets are equal (checked, `props-diff.json`). Also `as` of `Flex`, `Grid`, `Quote`, `TableContainer`, `View` is declared by the engine now (prints as a union of tag names) but accepts a component exactly as before (compiled `<View as={Link} />` against HEAD: no error).

**Values and defaults.** `catalog-diff.json`: 93 components on both sides, every option (`values`, `default`, `scale`), `content`, `twoWay`, `domEvents`, `variants`, `example`, `isPlaceable` equal; the folder (old) = `subpath` (new) for each. `defaults-diff.json`: every destructuring default of every component source (401 files) is equal; the one reported difference is `ThemeProvider`'s internal `theme = baseTheme` default, now applied in the body (same behaviour). `ThemeDefaults` (24 keys, `theme.defaults`) is unchanged.

**Behaviour changes visible in the sources** (the diff of the 401 source files present on both sides is: imports, `'use client'`, and the lines below):

| Where                                                                                                                    | Change                                                                                                                                  | Item             |
| ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| every file that wrote opacity as a hex suffix (Tabs/Tab, Tabs, MenuItem, MenuList, NumberInput, Breadcrumbs, RangeInput) | `${main}1F` -> `alpha(main, 0.12)` (`color-mix`); `-${theme.borderWidths.base}` -> `negate(...)`                                        | OUT-006, STY-012 |
| Tooltip                                                                                                                  | the arrow's position is class-based (live values); `slotProps.arrow.style` can no longer set `top/right/bottom/left`                    | CMP-005          |
| RangeInput                                                                                                               | thumb place is a live value (class + CSS variable), `zIndex` of the last used thumb is a class; no `style` attribute                    | STY-015          |
| LinearProgress                                                                                                           | segment width/left are props of a styled segment, not inline `style`                                                                    | STY-015          |
| Portal                                                                                                                   | children wrapped in `ThemeScope` (re-renders the nested provider's wrapper around portalled content)                                    | OUT-005          |
| LayoutProvider / ThemeProvider                                                                                           | the outermost provider renders no element and declares the theme on `:root`; a nested one renders a wrapper `div` (`display: contents`) | OUT-004, OUT-003 |
| View, Table, TableCell, TableRow, TableHead, TableBody, TableFooter                                                      | `systemProps` order: `colorSystem` moved after `typography`/`border`                                                                    | CMP-006          |
| Sidebar                                                                                                                  | `shouldForwardProp` is `createShouldForwardProp([...props, ...])` (style props no longer reach the element)                             | (fix, no action) |
| Typography                                                                                                               | `theme.typography[variant].element` is a string tag name (cast to `ElementType`)                                                        | CMP-003          |
| `text.inherit`                                                                                                           | real keyword `inherit` (was a CSS variable that resolved to nothing)                                                                    | OUT-007          |
| interactive components                                                                                                   | `'use client'`                                                                                                                          | OUT-008          |
| ARIA / elements                                                                                                          | no `aria-*`, `role` or rendered-element change appears in the diff of any component source                                              | -                |

## 4. Theme

| Topic                                                        | 2.2.0                                                                                                                                                  | 0.1.0                                                                                                                                                                                                                                                       | Item                                       |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `baseTheme`                                                  | `@soroush.tech/design-system/theme`                                                                                                                    | `@gild-ui/core/theme`; the structure, no color: the 2.x theme is `darkTheme`                                                                                                                                                                                                      | IMP-THEME-CORE                             |
| `createTheme(base, overrides)`                               | deep merge, returns `Theme` (with breakpoint helpers)                                                                                                  | same merge (`deepMerge` now in `@gild-ui/core/utils`); result type keeps keys the overrides add (`ThemeMerge`); `components` in overrides is a type error                                                                                                   | THM-001, THM-008                           |
| Theme shape                                                  | 32 keys + `components?`                                                                                                                                | 32 keys, no `components` in the core `Theme`; the React `Theme` (`Theme & { components? }`, from `useTheme`) has it; markdown still adds `mermaid`, `syntax` by augmentation                                                                                | THM-002                                    |
| `ThemeOverride`                                              | `DeepPartial<Theme>` (with `components`)                                                                                                               | `DeepPartial<Theme>` without `components`; `createTheme` takes `ThemeOverrides<T, O>`                                                                                                                                                                       | THM-001                                    |
| Token naming                                                 | values inlined                                                                                                                                         | in style functions (`styled`, `Global`, `components` callbacks) tokens are `--soroush-<scale>-<key>` variable references (`rawKeys`: breakpoints, components, defaults, transitions, sizes, typography, layout stay real); `useTheme()` returns real values | THM-011, STY-012, OUT-003                  |
| Type registration                                            | augmentation only: `declare module '@soroush.tech/design-system/theme' { interface ThemePalette { brand: PaletteEntry } }`                             | the same augmentation at `@gild-ui/core/theme`, and `defineThemes` + `declare module '@gild-ui/core/theme' { interface Register { themes: typeof themes } }`                                                                                                | THM-004, THM-006                           |
| `ThemeProvider` props                                        | `children`, `theme?` (default `baseTheme`), `defaults?`                                                                                                | same three props; generic `T`, `theme` checked against the registered shape; same default                                                                                                                                                                   | THM-009                                    |
| `components` customization                                   | `ComponentConfig<OwnerState, Slot>`: `defaultProps`, `styleOverrides` (per slot, object or `({ theme, ownerState })`), `variants` (`{ props, style }`) | same shape and semantics; `$owner` (type only); `<Name>ThemeConfig`, `ThemeComponents` generated; set via `defineThemes`                                                                                                                                    | THM-001, THM-005, THM-010, EXP-002         |
| `defaults` (`ThemeDefaults`)                                 | 24 keys                                                                                                                                                | same 24 keys, same `themeDefault(theme, key, fallback)`                                                                                                                                                                                                     | -                                          |
| Server components                                            | not applicable                                                                                                                                         | `configure({ serverTheme })` in the app's `setup()`                                                                                                                                                                                                         | THM-007, SET-001, SET-002                  |
| `useTheme`, `useDefaultProps`, `withTheme`, `LayoutProvider` | `./theme`                                                                                                                                              | `@gild-ui/react`; registered-theme typing; `useMediaQuery` is new                                                                                                                                                                                           | IMP-THEME-REACT, CMP-001, CMP-002, CMP-004 |

## 5. Styling system, server rendering, output

| Name                                     | Came from (2.2.0)                                                                                                                                      | Is now                                                                                                                                                                                                       |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `styled`                                 | root, Emotion `styled` wrapped by `style/styled.ts`                                                                                                    | `@gild-ui/react` (and `/styled`), `@umber-style/styled` wrapped by the same file; same options (`name`, `slot`, `systemProps`, `overridesResolver`)                                                          |
| `css`                                    | root, `@emotion/react`                                                                                                                                 | `@gild-ui/react` (and `/css`), `@umber-style/react`; static styles only, a function is a `TypeError`                                                                                                         |
| `keyframes`                              | root, `@emotion/react`                                                                                                                                 | `@gild-ui/react` (and `/keyframes`); template or steps object                                                                                                                                                |
| `Global`                                 | `/engine` (Emotion `Global`)                                                                                                                           | `@gild-ui/react` (and `/Global`); `globalStyles` stays in `/engine`                                                                                                                                          |
| `useTheme`, `withTheme`, `ThemeProvider` | `/theme`                                                                                                                                               | `@gild-ui/react` (and each name's own entry)                                                                                                                                                                 |
| `useStyle`                               | `/style`                                                                                                                                               | `@gild-ui/react`; new `useStyleValue`, `alpha`, `negate`; `StylesConsumer` removed (EXP-005)                                                                                                                 |
| `shouldForwardProp`                      | `createShouldForwardProp`, `props` re-exported from the root                                                                                           | `@soroush.tech/styled-system/should-forward-prop` (import it there)                                                                                                                                          |
| `css` prop                               | not part of the API; works only if the app set Emotion's `jsxImportSource` (a Paper README example shows it)                                           | none (STY-004)                                                                                                                                                                                               |
| cache                                    | `styleCache` (Emotion cache, key `soroush`) used only by SSR providers; `styled` used Emotion's default cache (class `css-<hash>`)                     | `styleCache` (UmberStyle cache, key `soroush`) is the one cache the engine writes to; classes `soroush-<hash>`                                                                                               |
| SSR (Next)                               | client `Providers` with an Emotion registry (`createCache`, `cache.compat`, `useServerInsertedHTML`) over `CacheProvider` + `ThemeProvider` + `Global` | server layout + `ThemeProvider`; `providers.tsx` imports the themes, and `setup()` (`configure({ serverTheme })`) is called by `instrumentation.ts`, `instrumentation-client.ts` and the layout; no registry |
| SSR (others)                             | `@emotion/server` extraction                                                                                                                           | `styleServer` of `@gild-ui/react/server` under `<CacheProvider value={styleCache}>`                                                                                                                |
| style element                            | `<style data-emotion="css <ids>">` (or `<key> ...`)                                                                                                    | `<style data-style="soroush">`; server: `data-precedence="soroush" data-href`, registry: `data-umber ... data-umber-registry`; nonce from the page's `script[nonce]`                                         |
| class prefix                             | `css-` (default) / the app's cache key                                                                                                                 | `soroush-`                                                                                                                                                                                                   |

## 6. Dependencies and peers

|                                    | 2.2.0                                                                                                                                                                             | 0.1.0                                                                                                                                                                             |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@soroush.tech/design-system` deps | `@emotion/cache ^11.14.0`, `@emotion/react ^11.14.0`, `@emotion/styled ^11.14.1`, `@soroush.design/cli 0.1.0`, `@soroush.tech/styled-system ^6.0.1`                               | `@gild-ui/react`: `@gild-ui/core`, `@gild-ui/hooks`, `@soroush.tech/styled-system ^6.0.3`, `@umber-style/cache ^0.8.0`, `@umber-style/react ^0.8.0`, `@umber-style/styled ^0.8.0` |
| peers                              | `react ^18 \|\| ^19`, `react-dom ^18 \|\| ^19`                                                                                                                                    | `react ^19.2.8`, `react-dom ^19.2.8`                                                                                                                                              |
| markdown                           | deps `mermaid ^12.3.0`, `react-markdown ^10.1.0`, `rehype-*`, `remark-*`, `unified ^11.0.5`; peers `@soroush.tech/design-system ^1.3.3 \|\| ^2.0.0`, `react`, `react-dom` (18/19) | `@gild-ui/react-markdown`: the same third-party deps + `@gild-ui/core`, `@gild-ui/hooks`; peers `@gild-ui/react`, `react ^19.2.8`, `react-dom ^19.2.8`                            |
| hooks                              | `@soroush.tech/hooks` private, peer `react ^19.2.8`                                                                                                                               | `@gild-ui/hooks`, peer `react ^19.2.8`                                                                                                                                            |
| bin                                | `design-system` -> `dist/bin.mjs` (`init`)                                                                                                                                        | none; `npx @soroush.design/cli init` (bin `soroush-design`)                                                                                                                       |
| remove from apps                   | `@emotion/*` (also `@emotion/server`, `@emotion/css`)                                                                                                                             | engine packages come with `@gild-ui/react`                                                                                                                                        |
| add to apps                        | -                                                                                                                                                                                 | `@gild-ui/core` (themes), `@soroush.tech/styled-system` (style props)                                                       |

## 7. Items

Evidence is `file:line` at the tag (`2.2.0:`), at `HEAD:` or in a published tarball (`npm ...:`). "2.2.0 fixtures" is how many occurrences the sanity pass found in the consumers at the tag (section 8).

### imports

#### IMP-COMP - mechanical

- **From:** @soroush.tech/design-system/<Component> (62 subpaths: Accordion ... Zoom, Menu, Tabs, Table ...)
- **To:** @gild-ui/react/<Component> (same name)
- **How:** Import rewrite of the specifier: `@soroush.tech/design-system/X` -> `@gild-ui/react/X`. Every name exported at an old component path is exported at the same path of the new package (0 removed, 0 renamed, 0 changed kind); the new paths only add names (`XOwnerState`, `XSlot`, `XThemeConfig`, `useHoldRepeat`, `useAutoHide`). Also covers `import type`, `export ... from`, `require`, `import()` with a string literal, and `vi.mock`/`jest.mock` specifiers.
- **2.2.0 fixtures:** 196 occurrence(s) in 59 file(s) - docs-app 94, docs content 3, cli init templates + type-test app 1, lab 2, story-demo 29, mcp + plugin 7, markdown package 60; e.g. 2.2.0:apps/docs/src/common/ComponentCard/ComponentCard.tsx:1, 2.2.0:apps/docs/src/pages/index/+Page.tsx:2, 2.2.0:apps/docs/src/pages/packages/+Page.tsx:1
- **Evidence:** `npm @soroush.tech/design-system@2.2.0:package.json:44`, `HEAD:packages/react/package.json:32`

#### IMP-ROOT-SS - mechanical

- **From:** @soroush.tech/design-system (root) - the style-prop functions and types it re-exported (`space`, `layout`, `color`, `typography`, `border`, `flexbox`, `grid`, `position`, `compose`, `system`, `variant`, `get`, `createParser`, `breakpointQueries`, `SpaceProps`, `LayoutProps`, ...; 233 names)
- **To:** @soroush.tech/styled-system (root)
- **How:** Import rewrite per name: the old root did `export * from '@soroush.tech/styled-system'`; the new `@gild-ui/react` root re-exports nothing of it. Move the specifiers to `@soroush.tech/styled-system`, and add `@soroush.tech/styled-system`, at the version `@gild-ui/react` depends on (`^6.1.0`), to the app's own dependencies (it was only transitive before: DEP-005). Every name exists at the new package root (233/233 verified with the compiler API).
- **2.2.0 fixtures:** 6 occurrence(s) in 6 file(s) - docs-app 6; e.g. 2.2.0:apps/docs/src/common/ComponentHero/ComponentHero.tsx:2, 2.2.0:apps/docs/src/common/Footer/Footer.tsx:1, 2.2.0:apps/docs/src/common/NavRail/NavRail.tsx:1
- **Evidence:** `2.2.0:packages/design-system/src/index.ts:11`, `HEAD:packages/react/src/index.ts:3`

#### IMP-ROOT-SP - mechanical

- **From:** @soroush.tech/design-system (root): `createShouldForwardProp`, `props`
- **To:** @soroush.tech/styled-system/should-forward-prop
- **How:** Import rewrite: the old root re-exported these two from the styled-system subpath `should-forward-prop`; import them from there directly. Same functions (STY-005 covers the forwarding behaviour of the engine).
- **2.2.0 fixtures:** 1 occurrence(s) in 1 file(s) - docs-app 1; e.g. 2.2.0:apps/docs/src/common/ComponentHero/ComponentHero.tsx:2
- **Evidence:** `2.2.0:packages/design-system/src/index.ts:12`, `HEAD:packages/react/src/Button/Button.tsx:20`

#### IMP-ROOT-STYLING - mechanical

- **From:** @soroush.tech/design-system (root): `styled`, `css`, `keyframes`
- **To:** @gild-ui/react (root; also @gild-ui/react/styled, /css, /keyframes)
- **How:** Import rewrite. The names are kept; their semantics changed with the engine - `css` and `keyframes` are no longer Emotion's (STY-002, STY-003), `styled` keeps its call forms (STY-001).
- **2.2.0 fixtures:** 27 occurrence(s) in 16 file(s) - docs-app 8, docs content 2, lab 1, story-demo 1, mcp + plugin 9, markdown package 6; e.g. 2.2.0:apps/docs/src/common/ComponentHero/ComponentHero.tsx:2, 2.2.0:apps/docs/src/common/Footer/Footer.tsx:1, 2.2.0:apps/docs/src/common/NavRail/NavRail.tsx:1
- **Evidence:** `2.2.0:packages/design-system/src/index.ts:6`, `HEAD:packages/react/src/style/styled.ts:14`

#### IMP-ROOT-TYPES - mechanical

- **From:** @soroush.tech/design-system (root) types: `Theme`, `PaletteColor`, `CSSObject`
- **To:** `Theme`, `PaletteColor` -> @gild-ui/core/theme; `CSSObject` -> @gild-ui/react
- **How:** Import rewrite per name. `Theme` loses `components` (THM-002); `CSSObject` is the new engine's type (STY-013).
- **2.2.0 fixtures:** 9 occurrence(s) in 8 file(s) - docs-app 3, mcp + plugin 3, markdown package 3; e.g. 2.2.0:apps/docs/src/common/ComponentHero/ComponentHero.tsx:2, 2.2.0:apps/docs/src/theme/GlobalStyles.tsx:5, 2.2.0:apps/docs/src/theme/themes.ts:1
- **Evidence:** `2.2.0:packages/design-system/src/index.ts:10`, `HEAD:packages/react/src/index.ts:16`

#### IMP-THEME-CORE - mechanical

- **From:** @soroush.tech/design-system/theme: `createTheme`, `baseTheme`, `themeDefault`, the token scales (`space`, `radii`, `typography`, ...), `up/down/only/between/not`, `containerQueries`, `Theme*`, `Palette*`, `*Entry`, `Layout*`, `DeepPartial`, `ThemeOverride`, ... (70 names)
- **To:** @gild-ui/core/theme
- **How:** Import rewrite per name (the old `./theme` mixed pure tokens and React; the new core has the pure part). Same names. `baseTheme` had 223 leaf keys on both sides, 0 added, 0 removed, 0 changed (basetheme-diff.json), until 2026-12-06: it is the structure of a theme with no color now, and the dark theme it was is `darkTheme` (THM-013).
- **2.2.0 fixtures:** 43 occurrence(s) in 23 file(s) - docs-app 2, docs content 4, cli init templates + type-test app 6, story-demo 16, mcp + plugin 2, markdown package 13; e.g. 2.2.0:apps/docs/src/theme/themes.ts:2, 2.2.0:apps/docs/content/docs/installation.md:17, 2.2.0:apps/docs/content/docs/usage.md:17
- **Evidence:** `npm @soroush.tech/design-system@2.2.0:package.json:634`, `HEAD:packages/core/package.json:33`

#### IMP-THEME-REACT - mechanical

- **From:** @soroush.tech/design-system/theme: `ThemeProvider`, `LayoutProvider`, `LayoutProviderProps`, `useTheme`, `useDefaultProps`, `withTheme`, `ThemeComponents`, `ComponentConfig`, `CSSObject`
- **To:** @gild-ui/react (root; each also at @gild-ui/react/<Name>)
- **How:** Import rewrite per name; split the old import line, the rest of the names go to `@gild-ui/core/theme` (IMP-THEME-CORE). Props of `ThemeProvider` are unchanged (`theme`, `defaults`, `children`); typing changes are THM-009, THM-011, CMP-002.
- **2.2.0 fixtures:** 32 occurrence(s) in 31 file(s) - docs-app 9, docs content 1, cli init templates + type-test app 2, story-demo 10, mcp + plugin 1, markdown package 9; e.g. 2.2.0:apps/docs/src/common/ComponentCard/ComponentCard.test.tsx:5, 2.2.0:apps/docs/src/common/DocsNav/DocsNav.test.tsx:6, 2.2.0:apps/docs/src/common/Footer/Footer.test.tsx:3
- **Evidence:** `2.2.0:packages/design-system/src/theme/index.ts:3`, `HEAD:packages/react/src/index.ts:3`

#### IMP-THEME-OWNERSTATE - mechanical

- **From:** @soroush.tech/design-system/theme: `<Component>OwnerState` types (29: ButtonOwnerState, TabsOwnerState, MenuItemOwnerState, ...)
- **To:** @gild-ui/react/<Component> (the entry of the component that owns it)
- **How:** Import rewrite per name; the table in imports.json gives the exact entry for each (e.g. `TabOwnerState` -> `@gild-ui/react/Tabs`, `MenuListOwnerState` -> `@gild-ui/react/Menu`). Their `color`/`size`/`variant` fields are typed `ThemeColor`/`ThemeSize`/`ButtonVariant` now (same values with the built-in theme).
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/theme/themes.ts:650`, `HEAD:packages/react/src/Button/Button.types.ts:8`

#### IMP-THEME-BREAKPOINTS - mechanical

- **From:** @soroush.tech/design-system/theme: `withBreakpointHelpers`, `BreakpointHelpers`
- **To:** @gild-ui/core/breakpoints
- **How:** Import rewrite per name.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/theme/breakpoints.ts:22`, `HEAD:packages/core/src/breakpoints/index.ts:1`

#### IMP-STYLE - mechanical

- **From:** @soroush.tech/design-system/style: `useStyle`
- **To:** @gild-ui/react (root; also at /useStyle)
- **How:** Import rewrite. `useStyleValue` and `LiveValue` are new. `withStyles`, `StyleFactory` and `StyleInput` have no successor: the import is reported (EXP-005) and the call has its own item (CMP-007).
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `npm @soroush.tech/design-system@2.2.0:package.json:654`, `HEAD:packages/react/src/entries/useStyle.ts:1`

#### IMP-ENGINE-GLOBAL - mechanical

- **From:** @soroush.tech/design-system/engine: `Global`
- **To:** @gild-ui/react (root or /Global) - NOT /engine any more
- **How:** Import rewrite per name: `Global` left the engine entry. The rest of the old `./engine` names stay at `@gild-ui/react/engine` (IMP-ENGINE).
- **2.2.0 fixtures:** 4 occurrence(s) in 4 file(s) - docs-app 1, cli init templates + type-test app 2, mcp + plugin 1; e.g. 2.2.0:apps/docs/src/theme/GlobalStyles.tsx:8, 2.2.0:packages/cli/src/templates/templates.ts:110, 2.2.0:packages/cli/type-tests/init/src/theme/Providers.ts:4
- **Evidence:** `2.2.0:packages/design-system/src/engine/index.ts:1`, `HEAD:packages/react/src/engine/index.ts:5`

#### IMP-ENGINE - mechanical

- **From:** @soroush.tech/design-system/engine: `globalStyles`, `CacheProvider`, `styleCache`, `createCache`
- **To:** @gild-ui/react/engine (same path)
- **How:** Import rewrite of the specifier only. The names are kept but are the new engine's: `createCache` takes UmberStyle's options, `CacheProvider`/`styleCache` are used with `styleServer` of `@gild-ui/react/server` (STY-007, STY-008, STY-009).
- **2.2.0 fixtures:** 7 occurrence(s) in 6 file(s) - docs-app 4, cli init templates + type-test app 2, mcp + plugin 1; e.g. 2.2.0:apps/docs/src/common/Bootstrap.tsx:2, 2.2.0:apps/docs/src/renderer/+onRenderHtml.tsx:6, 2.2.0:apps/docs/src/theme/GlobalStyles.tsx:8
- **Evidence:** `2.2.0:packages/design-system/src/engine/index.ts:3`, `HEAD:packages/react/src/engine/index.ts:2`

#### IMP-UTILS - mechanical

- **From:** @soroush.tech/design-system/utils: `alpha`, `clamp`, `luminance`, `generateBoxShadow`
- **To:** @gild-ui/core/utils
- **How:** Import rewrite per name. NOTE `alpha` here is the hex helper, kept; the styling system's own `alpha` (`color-mix`, from `@gild-ui/react`) is the one to use inside styles (STY-012).
- **2.2.0 fixtures:** 9 occurrence(s) in 7 file(s) - docs-app 6, mcp + plugin 3; e.g. 2.2.0:apps/docs/src/common/ComponentHero/ComponentHero.tsx:3, 2.2.0:apps/docs/src/common/Footer/Footer.tsx:7, 2.2.0:apps/docs/src/common/OnThisPage/OnThisPage.tsx:3
- **Evidence:** `npm @soroush.tech/design-system@2.2.0:package.json:704`, `HEAD:packages/core/src/utils/index.ts:1`

#### IMP-TESTING - mechanical

- **From:** @soroush.tech/design-system/testing: `installPopover`
- **To:** @gild-ui/react/testing
- **How:** Import rewrite.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `npm @soroush.tech/design-system@2.2.0:package.json:644`, `HEAD:packages/react/package.json:95`

#### IMP-CATALOG - mechanical

- **From:** @soroush.tech/design-system/catalog (`catalog` + 9 types)
- **To:** @gild-ui/react/catalog (the platform-neutral data is also at @gild-ui/core/catalog)
- **How:** Import rewrite. Entries gain `slots` and `ownerState`; each entry's `module` value reads `@gild-ui/react/<subpath>` (was `@soroush.tech/design-system/<folder>`): a tool that compares or prints it sees the new package name.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `npm @soroush.tech/design-system@2.2.0:package.json:624`, `HEAD:packages/react/src/catalog/index.ts:11`

#### IMP-MD - mechanical

- **From:** @soroush.tech/markdown (root) and /CodeBlock /Control /Editor /LiveEdit /Mermaid /Preview /Toolbar
- **To:** @gild-ui/react-markdown (same subpaths)
- **How:** Import rewrite of the specifier. All 12 values and 13 types of the root and every subpath are kept (props of its 15 components identical, props-diff.json). The `peerDependencies` entry `@soroush.tech/design-system ^1.3.3 || ^2.0.0` becomes `@gild-ui/react` (DEP-003).
- **2.2.0 fixtures:** 12 occurrence(s) in 12 file(s) - docs-app 4, story-demo 8; e.g. 2.2.0:apps/docs/src/common/Readme/Readme.tsx:2, 2.2.0:apps/docs/src/common/ReleaseNotes/ReleaseNotes.tsx:2, 2.2.0:apps/docs/src/mdx/mdxComponents.tsx:16
- **Evidence:** `npm @soroush.tech/markdown@1.3.0:package.json:42`, `HEAD:packages/react-markdown/package.json:33`

#### IMP-MD-CONTEXT - mechanical

- **From:** @soroush.tech/markdown/MarkdownContext (reachable only through the `./*` wildcard of 1.3.0)
- **To:** @gild-ui/react-markdown (root: `MarkdownContext`, `useMarkdownContext`)
- **How:** Import rewrite to the root: the new package lists its entries and has no wildcard, so there is no `/MarkdownContext` path.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `npm @soroush.tech/markdown@1.3.0:package.json:42`, `HEAD:packages/react-markdown/package.json:31`

#### IMP-HOOKS - mechanical

- **From:** @soroush.tech/hooks/useCopyToClipboard (private workspace package of 2.2.0, never on npm)
- **To:** @gild-ui/hooks/useCopyToClipboard (also /useControlled, /useDebounce, /useDebouncedCallback, /useEventCallback, /useMergedRefs)
- **How:** Import rewrite; only apps inside the old monorepo ever imported it. `useCopyToClipboard`, `COPIED_RESET_MS`, `UseCopyToClipboardResult` are unchanged.
- **2.2.0 fixtures:** 2 occurrence(s) in 2 file(s) - story-demo 1, markdown package 1; e.g. 2.2.0:packages/story-demo/src/StoryDemo/StoryDemo.tsx:5, 2.2.0:packages/markdown/src/CodeBlock/CodeBlock.tsx:6
- **Evidence:** `2.2.0:packages/hooks/package.json:2`, `HEAD:packages/react-hooks/package.json:32`

#### IMP-UNTESTED-PATHS - mechanical

- **From:** @soroush.tech/design-system/utils/test/{renderWithTheme,storiesArgs,storiesOptions,storiesToggle} (in the source `exports` of 2.2.0, not in the published ones)
- **To:** @gild-ui/react/utils/test/... (same relative paths, still source-only helpers)
- **How:** Import rewrite for monorepo consumers (docs app, markdown, story-demo, lab); npm consumers of 2.2.0 could not import them.
- **2.2.0 fixtures:** 11 occurrence(s) in 10 file(s) - docs-app 2, lab 1, story-demo 1, markdown package 7; e.g. 2.2.0:apps/docs/src/demos/scope.ts:4, 2.2.0:apps/docs/src/demos/scope.ts:6, 2.2.0:packages/lab/src/Chip/Chip.test.tsx:3
- **Evidence:** `2.2.0:packages/design-system/package.json:103`, `HEAD:packages/react/package.json:97`

#### IMP-DYNAMIC - manual

- **From:** a specifier assembled at run time (`import('@soroush.tech/design-system/' + name)`, a template literal, `importSubpathOf(item)`)
- **To:** the same string with the new package
- **How:** The step reports each file and line: a rewrite cannot know the value. The user changes the prefix (and checks the name exists: every component folder name is unchanged).
- **Message:** This import builds its path at run time, so migrate could not rewrite it: change the old package name in the path to its Gild UI package (a component is at `@gild-ui/react/<Component>`, under the same name).
- **2.2.0 fixtures:** 1 occurrence(s) in 1 file(s) - docs-app 1; e.g. 2.2.0:apps/docs/src/pages/design-system/api/@name/+Page.tsx:27
- **Evidence:** `2.2.0:apps/docs/src/pages/design-system/api/@name/+Page.tsx:5`

#### IMP-OLD-ENGINE - manual

- **From:** imports of `@emotion/react`, `@emotion/styled`, `@emotion/cache`, `@emotion/css`, `@emotion/server` in the app's own code
- **To:** no equivalent import; use the styling system of `@gild-ui/react` (styled, css, keyframes, Global, useStyle) and, for server extraction, `styleServer` of `@gild-ui/react/server`
- **How:** The step reports each import with file and line and names the replacement from STY-014 (`css`/`keyframes`/`Global`/`useTheme`/`ThemeProvider` have equivalents; `jsx`, `ClassNames`, `Interpolation`, `SerializedStyles` do not). 2.2.0 pulled `@emotion/react` and `@emotion/styled` in as dependencies, so apps imported them without declaring them.
- **Message:** The import on this line is of the previous styling engine, which Gild UI does not use: import each name from its Gild UI module, as listed, and rewrite the code that uses a name with no Gild UI module with `styled`, `css` or `useStyle` of `@gild-ui/react`.
- **2.2.0 fixtures:** 9 occurrence(s) in 7 file(s) - docs-app 3, story-demo 5, mcp + plugin 1; e.g. 2.2.0:apps/docs/src/demos/scope.ts:2, 2.2.0:apps/docs/src/renderer/+onRenderHtml.test.tsx:20, 2.2.0:apps/docs/src/renderer/+onRenderHtml.tsx:3
- **Evidence:** `npm @soroush.tech/design-system@2.2.0:package.json:731`

### exports

#### EXP-001 - manual

- **From:** `ThemeCustomizationOptions` (type, root)
- **To:** removed (not exported)
- **How:** Report file:line. The options object of `styled(tag, { name, slot, systemProps, overridesResolver })` has the same fields; type it with `Parameters<typeof styled>[1]` or drop the annotation.
- **Message:** Type the options of `styled(tag, { name, slot, ... })` with `Parameters<typeof styled>[1]`, or drop the annotation.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/style/styled.ts:20`, `HEAD:packages/react/src/style/styled.ts:27`

#### EXP-002 - manual

- **From:** `ComponentStyle<OwnerState>`, `ComponentVariant<OwnerState>` (types, /theme)
- **To:** removed (declared in the package, not exported)
- **How:** Report file:line. Replace with `ThemeComponents` (`@gild-ui/react`) and `satisfies ThemeComponents` for a whole `components` object, or the per-component `<Name>ThemeConfig` from the component's entry.
- **Message:** Type a whole `components` object with `satisfies ThemeComponents` (from `@gild-ui/react`), or one component's looks with its `<Name>ThemeConfig`, from the component's entry.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/theme/themes.ts:405`, `HEAD:packages/react/src/theme/themes.ts:22`

#### EXP-003 - manual

- **From:** `CardSlotIconProps`, `CardSlotTypographyProps` (types, /theme)
- **To:** removed
- **How:** Report file:line. Use `ComponentProps<typeof Icon>` / `TypographyProps` (`@gild-ui/react/Typography`).
- **Message:** Use `ComponentProps<typeof Icon>` for the icon, and `TypographyProps` from `@gild-ui/react/Typography` for the text.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/theme/themes.ts:742`

#### EXP-004 - manual

- **From:** `TabsVariants` (augmentable interface, /theme)
- **To:** removed: a Tabs look is now declared by the registered theme (`components.Tabs.variants`); `TabsVariant` (`@gild-ui/react/Tabs`) is the resulting union
- **How:** Report every `declare module '@soroush.tech/design-system/theme' { interface TabsVariants { ... } }` block and import of `TabsVariants`. The user moves each custom look to a `components.Tabs.variants` entry in `defineThemes` and registers the themes (THM-006). `ButtonVariants` stays an augmentable interface at `@gild-ui/core/theme`.
- **Message:** A look of Tabs is declared by the themes now: move each look of `TabsVariants` to an entry of `components.Tabs.variants` in `defineThemes`, and delete it here. `TabsVariant`, from `@gild-ui/react/Tabs`, is the union of the looks.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/theme/themes.ts:660`, `HEAD:packages/react/src/Tabs/Tabs/Tabs.types.ts:16`, `HEAD:packages/core/src/theme/types.ts:412`

#### EXP-005 - manual

- **From:** `StylesConsumer` (component, /style)
- **To:** removed
- **How:** Report each import and each `<StylesConsumer>` with file:line. In a function component call `useStyle` with a sheet (`StyleSheet.create((theme) => ({ ... }))`) and pass its entries as `style`; for a class component wrap it with `withStyle(sheet)` (`@gild-ui/react/withStyle`), which gives it the entries of the sheet as `styles`.
- **Message:** In a function component, call `useStyle` with a sheet, `StyleSheet.create((theme) => ({ ... }))`, and pass its entries as `style`; wrap a class component with `withStyle(sheet)` from `@gild-ui/react/withStyle`, which gives it the entries as `styles`.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/style/StylesConsumer.tsx:1`

### components

#### CMP-001 - manual

- **From:** withTheme(Component): `withTheme<P>(C: ComponentType<P & { theme: Theme }>)` returning a component that takes `P`
- **To:** `withTheme<P extends { theme: Theme }>(C: ComponentType<P>)` returning a component that takes `Omit<P, 'theme'>`
- **How:** Runtime unchanged (hands the theme as the `theme` prop). The step reports each `withTheme(` call: a class component whose props type did not declare `theme` must declare `theme: Theme` (`useTheme()`'s type) now. Type-level only.
- **Message:** `withTheme` still hands the theme as the `theme` prop, but the wrapped component has to declare it now: add `theme: Theme` (from `@gild-ui/core/theme`) to its props.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/theme/hoc/withTheme.tsx:5`, `HEAD:packages/react/src/theme/hoc/withTheme.tsx:8`

#### CMP-002 - manual

- **From:** `useTheme()` and `styled` callbacks typed with the package `Theme` (with `components?`)
- **To:** typed `Theme`: the theme registered with `Register`, else the package `ThemeShape` (core `ThemeShape` + `components`)
- **How:** Type-level. Code that reads only built-in keys compiles unchanged; code reading keys it added by `declare module` augmentation compiles unchanged too (augmentation of `@gild-ui/core/theme` is kept: THM-004). Report only on compile errors.
- **Evidence:** `2.2.0:packages/design-system/src/theme/hooks/useTheme.ts:8`, `HEAD:packages/react/src/theme/hooks/useTheme.ts:8`

#### CMP-003 - manual

- **From:** `TypographyVariantStyle.element: ElementType` (theme.typography[variant].element)
- **To:** `element: string`
- **How:** Type-level: a theme that sets `typography.<variant>.element` to a component (not a tag name) no longer type-checks. Report the `createTheme` call with an `element:` that is not a string literal.
- **Message:** `element` of a typography variant takes a tag name now, a string such as `'h2'`: a component here no longer type-checks. Give the tag name.
- **Evidence:** `2.2.0:packages/design-system/src/theme/themes.ts:321`, `HEAD:packages/core/src/theme/types.ts:328`

#### CMP-004 - manual

- **From:** `useDefaultProps(name)` return type `NonNullable<ThemeComponents[N]["defaultProps"]>`
- **To:** `Partial<NonNullable<ThemeComponents[N]["$owner"]>>`
- **How:** Type-level only; same runtime (`theme.components[name].defaultProps ?? {}`). Report on compile errors.
- **Evidence:** `2.2.0:packages/design-system/src/theme/hooks/useDefaultProps.ts:4`, `HEAD:packages/react/src/theme/hooks/useDefaultProps.ts:4`

#### CMP-005 - manual

- **From:** `<Tooltip slotProps={{ arrow: { style: { top|right|bottom|left } } }}>`
- **To:** those four keys of `slotProps.arrow.style` are dropped (the arrow's place is the tooltip's)
- **How:** Behaviour change visible in the source: the arrow's own `style` no longer merges position keys. The step searches `slotProps` objects with `arrow` and `style` and reports them; the user moves the offset to `styleOverrides.arrow` or removes it.
- **Message:** The Tooltip places its arrow itself now, so `top`, `right`, `bottom` and `left` in the arrow's `style` are ignored: move the offset to `styleOverrides.arrow` of the Tooltip in your themes' components, or remove it.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/Tooltip/Tooltip.tsx:459`, `HEAD:packages/react/src/Tooltip/Tooltip.tsx:259`

#### CMP-006 - manual (report-only)

- **From:** style props order on View-based components: `systemProps: [space, layout, colorSystem, typography, border, ...]` (View, Table, TableCell, TableRow, ...)
- **To:** `[space, layout, typography, border, colorSystem, ...]`
- **How:** Report-only: when two style props write the same CSS property on one element (e.g. `bg` and `background`, `color` and `typography`), the later group wins, and the groups swapped places. Not detectable in user code with certainty; listed so a visual check is done.
- **Evidence:** `2.2.0:packages/design-system/src/View/View.tsx:84`, `HEAD:packages/react/src/View/View.tsx:83`

#### CMP-007 - manual

- **From:** `withStyles(style)(Component)`: the component gets `styles` as a `CSSObject`
- **To:** `withStyle(sheet)(Component)`: the component gets the entries of a sheet as `styles`; `withStyles` is not exported
- **How:** Report each `withStyles(...)(...)` call with file:line. Make the style a sheet entry and wrap the component with the engine's `withStyle`: `withStyle(StyleSheet.create((theme) => ({ root: <the body of getStyles, or the style object> })))(Component)`, and write `style={styles.root}` where the component used `styles`. A function component calls `useStyle(sheet)` instead. The entry is opaque: pass it on as `style` to a Gild UI component; reading inside it (`styles.root.color`, `{ ...styles.root }`) no longer works, so move that style into a `StyleSheet.create` entry of its own.
- **Message:** `withStyles` is gone: make the style an entry of a sheet, wrap the component with `withStyle(StyleSheet.create((theme) => ({ root: ... })))` from `@gild-ui/react/withStyle`, and write `style={styles.root}` where it used `styles`; a function component calls `useStyle(sheet)` instead. An entry cannot be read (`styles.root.color`, `{ ...styles.root }`): move a style the code reads into an entry of its own.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/style/hoc/withStyles.tsx:8`, `HEAD:packages/react/src/entries/withStyle.ts:3`

#### CMP-008 - manual

- **From:** `slotProps.<slot>` with a key that is not `style`, `className`, `data-*` or `aria-*`: a handler (`onClick`), an `id`, a `role`, or style props such as `p` and `bg` (a Popover's `paper` took the props of a Paper)
- **To:** a slot takes `style` (an entry of `StyleSheet.create`), `className`, `data-*` and `aria-*` only; behaviour stays out of slots
- **How:** Report each such key of a `slotProps` object with file:line. Move a handler to the component's own prop (`onClick` of the element the slot names). Move style props and an inline style into an entry of `StyleSheet.create` and give it as the slot's `style`. `id` and `role` belong to the component. `slotProps.list` of a Menu and a ContextMenu is a slot again, with `data-*`, `aria-*`, `className` and `style`, and stays as it is; its `onKeyDown` is CMP-010.
- **Message:** A slot takes only `style` (an entry of `StyleSheet.create`), `className`, `data-*` and `aria-*` now: move a handler to the component's own prop, an `id` or a `role` to the component, and style props or an inline style into a `StyleSheet.create` entry given as the slot's `style`.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/Menu/MenuList/MenuList.tsx:57`, `HEAD:packages/react/src/style/overrides.ts:16`

#### CMP-009 - mechanical

- **From:** `<Popover slotProps={{ paper: { ... } }}>`
- **To:** `<Popover slotProps={{ root: { ... } }}>`: the surface is the slot the theme has always called `root`
- **How:** Rename the key `paper` to `root` in the `slotProps` of a Popover. When the object has a `root` already, or `paper` is written as shorthand, the step reports it instead: merge the two by hand. Keys of the slot that are not `style`, `className`, `data-*` or `aria-*` are reported as CMP-008.
- **Message:** A Popover's `paper` slot is called `root` now: merge the two into `root`.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/Popover/Popover.tsx:56`, `HEAD:packages/react/src/Popover/Popover.tsx:62`

#### CMP-010 - mechanical

- **From:** `<Menu slotProps={{ list: { onKeyDown } }}>` and `<ContextMenu slotProps={{ list: { onKeyDown } }}>`: the handler ran before the list's own keys and could keep a key from the list
- **To:** `<Menu onKeyDown={onKeyDown}>`: the key events of the menu's lists (a submenu's too), fired after the menu has handled them - `preventDefault()` there does not undo what the menu did
- **How:** Move the `onKeyDown` of `slotProps.list` to the component's own `onKeyDown` prop when the value is a name or a path of names and the component has no `onKeyDown` yet; the step reports it instead when it cannot. The order changed: the handler now runs after the menu's own handling (arrows, Home, End, type-ahead, Escape), so a handler that stopped a key by preventing it no longer does; do that in a `MenuList` of your own where it has to.
- **Message:** Move it to the component's own `onKeyDown` prop by hand. It runs after the menu's own keys now (arrows, Home, End, type-ahead, Escape), so `preventDefault()` in it no longer stops them; to stop a key before the menu sees it, render a `MenuList` of your own.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/Menu/MenuList/MenuList.tsx:57`, `HEAD:packages/react/src/Menu/Menu/Menu.tsx:68`

#### CMP-011 - manual

- **From:** `data-*` (`data-testid` too) on a component that draws a box around its control - `Checkbox`, `Switch`, `Radio`, `TextInput`, `NumberInput`, `RangeInput`, `NativeSelect`, `Select` with `native`, `Autocomplete`, `Chip`, `Snackbar`, `ScrollArea`, `FabMenu`, `Menu`, `ContextMenu`, `Tabs`, `AccordionSummary` - and the `id` of a `Tabs`: they landed on the outer box
- **To:** they land on the component's main element, the one with the role that the user works: the `<input>` (of a `RangeInput`, the first thumb's), the `<select>`, the combobox of an `Autocomplete`, the body of a `Chip`, the `role="status"` box of a `Snackbar`, the viewport of a `ScrollArea`, the button of a `FabMenu`, the `role="menu"` list of a `Menu` or a `ContextMenu` (drawn only while it is open), the `role="tablist"` of a `Tabs` (its `nav` in navigation mode), the `<button>` of an `AccordionSummary`; `style`, `className` and the style props stay on the outer box
- **How:** Report each `data-*` attribute written on one of these components, and the `id` of a `Tabs`, with file:line. The code needs no change; what reads the attribute might: a test that finds the component by its test id now gets the control itself - `toBeChecked()` and `fireEvent.change` work on it as it is, but a query for what sat inside the old box (its label, its icon) no longer finds it under the control, and a closed `Menu` has no element with the id until it opens. A CSS selector or a script that read the attribute on the box finds it on the inner element. To keep an attribute on the box, give it in `slotProps.root`.
- **Message:** A test or a selector that found the box by it now finds the control: `toBeChecked()` and `fireEvent.change` work on it as before, but a query for what sat in the box (its label, its icon) no longer finds it under the control, and a closed Menu has no element with it until it opens. To keep the attribute on the box, give it in `slotProps.root`.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/Checkbox/Checkbox.tsx:244`, `HEAD:packages/react/src/utils/splitAttributes.ts:14`

### theme

#### THM-001 - manual

- **From:** `createTheme(baseTheme, { ..., components: { Button: { styleOverrides, variants, defaultProps } } })`
- **To:** `createTheme` takes tokens only; the components are the second argument of `defineThemes({ light, dark }, components)` and are shared by every theme
- **How:** The step reports each `createTheme` call with a `components` key (file:line) - a type error in the new package (`ThemeOverrides` types `components` as a message). The user pulls the `components` object out, passes it once to `defineThemes`, and imports the themes from its result. A single-theme app: `defineThemes({ light }, components)`. Checking: `components satisfies ThemeComponents`.
- **Message:** `createTheme` takes tokens only now: take this `components` out and pass it once, as the second argument of `defineThemes({ light, dark }, components)` from `@gild-ui/core/theme`, then import the themes from its result. With one theme: `defineThemes({ light }, components)`.
- **2.2.0 fixtures:** 5 occurrence(s) in 3 file(s) - docs-app 2, mcp + plugin 2, markdown package 1; e.g. 2.2.0:apps/docs/src/theme/themes.ts:40, 2.2.0:apps/docs/src/theme/themes.ts:143, 2.2.0:plugins/soroush-design-system/skills/soroush-design-system/references/theme.ts:124
- **Evidence:** `2.2.0:packages/design-system/docs/consumer/theme.ts:131`, `HEAD:packages/core/src/theme/createTheme.ts:33`, `HEAD:packages/core/src/theme/defineThemes.ts:82`

#### THM-002 - mechanical

- **From:** `Theme['components']` / `Theme` with `components` (the root `Theme` type)
- **To:** `@gild-ui/core/theme` `Theme` has no `components`; the typing is `ThemeComponents` (`@gild-ui/react`)
- **How:** Rewrite of the exact text `Theme['components']` -> `ThemeComponents` (import added from `@gild-ui/react`); any other use of `.components` on a `Theme`-typed value is reported (type error: use `useTheme()`'s type, which has it).
- **2.2.0 fixtures:** 1 occurrence(s) in 1 file(s) - mcp + plugin 1; e.g. 2.2.0:plugins/soroush-design-system/skills/soroush-design-system/references/theme.ts:105
- **Evidence:** `2.2.0:packages/design-system/docs/consumer/theme.ts:105`, `HEAD:packages/react/src/theme/themes.ts:69`

#### THM-003 - mechanical

- **From:** `const light: Theme = createTheme(baseTheme, {...})`
- **To:** no annotation: `Theme` is the app's registered theme, so a theme annotated with it reads its own type once the themes are registered (THM-006), a type cycle (`'light' is referenced directly or indirectly in its own type annotation`)
- **How:** The step removes `: Theme`, `: Record<K, Theme>` and `satisfies` either from every value built as a theme: `createTheme(...)`, `defineThemes(...)`, an object literal (`{ ...baseTheme, ... }`); its type is inferred. `Theme` is the one of the old theme paths or of `@gild-ui/core/theme`, under any alias. A parameter typed `Theme`, `Theme` anywhere else and a `Theme` of another module stay. An import of `Theme` that nothing uses after the edit is removed.
- **2.2.0 fixtures:** 4 occurrence(s) in 2 file(s) - docs-app 2, mcp + plugin 2; e.g. 2.2.0:apps/docs/src/theme/themes.ts:40, 2.2.0:apps/docs/src/theme/themes.ts:143, 2.2.0:plugins/soroush-design-system/skills/soroush-design-system/references/theme.ts:124
- **Evidence:** `2.2.0:packages/design-system/docs/consumer/theme.ts:124`, `HEAD:packages/react/docs/theming.md:113`

#### THM-004 - mechanical

- **From:** `declare module '@soroush.tech/design-system/theme' { interface ThemePalette | ThemeBackground | ThemeSizes | ThemeSpace | BreakpointOverrides | ButtonVariants | Theme ... }`
- **To:** `declare module '@gild-ui/core/theme' { ... }` (same interfaces; `Theme` is `ThemeShape`, in `declare module '@gild-ui/core/internal' { ... }`)
- **How:** Rewrite of the module specifier string of every `declare module` block, plus the matching `import type { PaletteEntry } from ...`. Every augmentable interface of the old module is exported by the new one except `TabsVariants` (EXP-004); `interface Theme` is renamed `interface ThemeShape`, since `Theme` is the registered theme, a type, and moves to a block of `@gild-ui/core/internal`, the entry of `ThemeShape` (the block is closed and opened again around it). `interface Theme { components?: ... }` blocks are reported (THM-005).
- **2.2.0 fixtures:** 5 occurrence(s) in 5 file(s) - cli init templates + type-test app 3, markdown package 2; e.g. 2.2.0:packages/cli/src/templates/templates.test.ts:22, 2.2.0:packages/cli/src/templates/templates.ts:15, 2.2.0:packages/cli/type-tests/init/src/theme/themes.ts:9
- **Evidence:** `2.2.0:packages/design-system/docs/theming.md:63`, `HEAD:packages/react/docs/theming.md:86`, `2.2.0:packages/cli/src/templates/templates.ts:15`

#### THM-005 - manual

- **From:** augmentation of `Theme` with a `components` key, or of the `ThemeComponents` interface
- **To:** no module to augment: each component's `<Name>ThemeConfig` is generated into `ThemeComponents`; the app's own looks are typed by the registered themes
- **How:** Report the block; the user deletes it and registers the themes (THM-006).
- **Message:** A theme has no `components` to augment now: each component's looks are typed from its entry, and the ones your app adds by its registered themes. Delete this block.
- **2.2.0 fixtures:** 9 occurrence(s) in 3 file(s) - markdown package 9; e.g. 2.2.0:packages/markdown/src/index.ts:38, 2.2.0:packages/markdown/src/index.ts:44, 2.2.0:packages/markdown/src/themeComponents.spec.tsx:5
- **Evidence:** `HEAD:packages/react/release-notes/0.1.0.md:72`, `2.2.0:packages/markdown/src/index.ts:42`

#### THM-006 - mechanical

- **From:** (2.2.0 types: augmentation only, e.g. `interface ThemePalette { brand: PaletteEntry }` plus a matching override)
- **To:** `export const themes = defineThemes({ light, dark }, components)` + `declare module '@gild-ui/core/theme' { interface Register { themes: typeof themes } }`
- **How:** New capability, optional but the way the typed props (`color="brand"`, `variant="pill"`) are produced now. When a file collects its `createTheme` calls in one place, the step wraps them in `defineThemes(themes, components)` and exports the result by its name; the app's setup module (SET-001) imports it. In the same TypeScript file it then writes the registration, `declare module '@gild-ui/core/theme' { interface Register { themes: typeof themes } }` (the form `init` writes), unless a `Register` declaration exists in the app already, and beside it the opt-out of the style props, `declare module '@soroush.tech/styled-system' { interface Register { values: 'wide' } }`, under a comment that removing it makes the style props take only the themes' tokens, so they keep taking raw values as in 2.2.0 (the app gets `@soroush.tech/styled-system` when it lists none, so the declaration resolves); a JavaScript app gets none. The pieces of the themes typed with `Theme['<key>']` are THM-012. An app of one theme, whose only `createTheme` call is the value of a top-level `const` (`export const editorTheme = createTheme(baseTheme, { syntax: syntaxDark })`), gets the same: `export const themes = defineThemes({ editor: createTheme(...) }, {})`, the key named after the const (`editorTheme` -> `editor`), and the const kept as `export const editorTheme = themes.editor`, so the app's imports of it keep working. When no file collects the themes in one place, the step reports the first `createTheme` call of each file with the recipe. Without the registration components accept the built-in values only, and augmentation blocks (THM-004) keep working.
- **Message:** migrate could not find your themes in one place (one object of `createTheme` calls, or consts gathered in one object), so it did not register them. Wrap them in `defineThemes` from `@gild-ui/core/theme`, export the result (`export const themes = defineThemes({ light, dark }, {})`), and add next to it `declare module '@gild-ui/core/theme' { interface Register { themes: typeof themes } }`. Until then, `color`, `variant` and `size` take only the built-in values.
- **Evidence:** `HEAD:packages/core/src/theme/register.ts:21`, `HEAD:packages/react/docs/theming.md:65`

#### THM-007 - manual

- **From:** (none) - `ThemeProvider` was the only place a theme was read, on server and client alike
- **To:** `setup()` in a module next to the themes, which calls `configure({ serverTheme: themes.<first> })` from `@gild-ui/react/engine` once for the whole program, with the theme the app starts in as `serverTheme` (the first theme), so server components read the app's `components`, `defaults` and tokens
- **How:** The step writes that setup module next to the module that collects the themes (SET-001) and calls it where the app's framework runs first (SET-002 lists what it could not edit). A server-rendered app with server components needs it; a client-only app is configured the same way, so the first render shows the theme the app starts in.
- **Evidence:** `packages/react/src/engine/configure.ts`, `HEAD:packages/react/docs/engine.md`

#### SET-001 - manual

- **From:** (none) - nothing configured the engine: `ThemeProvider` rendered the theme it was given, and server components had no theme to read
- **To:** `src/theme/setup.ts` (next to the themes): `export function setup() { configure({ serverTheme: themes.<first> }) }`, with `configure` from `@gild-ui/react/engine`
- **How:** The step writes the setup module next to the module that collects the themes, importing them by the name that module exports (it exports it now). An app of one theme (a top-level `const` that is the only `createTheme` call) gets the module too, configured with that theme, which the file now exports. It writes nothing over a file: when the module exists, or no module collects the themes in one place, it reports the lines to write.
- **Message:** The setup module gives server components, and a component with no provider above it, the theme the app starts in.
- **Evidence:** `HEAD:packages/react/src/engine/configure.ts`, `HEAD:packages/react/docs/engine.md`

#### SET-002 - manual

- **From:** (none) - nothing called a setup module
- **To:** `setup()` called once, first, in each entry of the framework: the file that starts a Vite or React Router app (and its server entry), `+onCreateGlobalContext` of Vike, an integration of Astro (`injectScript` before hydration and on the server), `instrumentation.ts`, `instrumentation-client.ts` and the root layout of Next.js
- **How:** The step detects the framework the way `init` does, creates the entry that is missing and adds the import and the call to the one that exists. An entry that is not the standard shape is never edited: the report holds the exact lines to add.
- **Message:** Each entry that runs first calls `setup()` once, before anything renders.
- **Evidence:** `HEAD:packages/react/docs/engine.md`, `HEAD:packages/cli/src/plan/setupWiring.ts`

#### SET-003 - manual

- **From:** the theme the app starts in is its own state: `useState(true)` behind a switch, `useState('dark')` behind a mode
- **To:** `configure({ serverTheme })` names it: what server components, and a component with no provider above it, read
- **How:** The step reads the first value of the state a `ThemeProvider`'s `theme` follows (a conditional on a boolean or a string state, or `themes[mode]`) and configures that theme. When it cannot read it, it configures the first theme and reports this: confirm `serverTheme` in the setup module.
- **Message:** Server components, and a component with no provider above it, read that theme.
- **Evidence:** `HEAD:packages/react/docs/engine.md`

#### SET-004 - manual

- **From:** (none) - tests and stories run the app's code on their own, without the entry that called the setup module
- **To:** `setup()` called first in the setup file of the tests (`setupFiles` of the Vitest or Jest config, or a `setupTests` file) and in `.storybook/preview`
- **How:** The step adds the import and the call to each of those files. One written with `require` is not edited: the report holds the line to add.
- **Message:** Tests and stories run your code without the app's entry, so their setup file calls `setup()` too.
- **Evidence:** `HEAD:packages/react/docs/testing.md`

#### THM-008 - manual

- **From:** `createTheme(base, overrides)` accepts any DeepPartial<Theme>
- **To:** same runtime merge; types: a scale in `palette|sizes|background|text|border|radii|fonts|space` accepts new keys only as whole entries, and `components` is rejected
- **How:** Report compile errors only (a partial `palette.brand`, for instance). Runtime merge rules are unchanged: objects recurse, arrays and functions replace, `undefined` is ignored.
- **Evidence:** `2.2.0:packages/design-system/src/theme/utils/createTheme.ts:47`, `HEAD:packages/core/src/theme/createTheme.ts:23`

#### THM-009 - manual

- **From:** `<ThemeProvider theme={x}>` accepts any `Theme`
- **To:** once themes are registered, a `theme` object with a key the registered themes lack is a type error (`Exact<T, Theme>`)
- **How:** Type-level, only after THM-006. Report compile errors.
- **Evidence:** `HEAD:packages/react/src/theme/ThemeProvider.tsx:13`

#### THM-010 - manual

- **From:** `theme.components.X.styleOverrides.slot({ theme, ownerState })` where `theme` is the full registered theme
- **To:** `theme` in a `components` callback is `ThemeShape`, the built-in shape, not the registered `Theme`
- **How:** Type-level: a callback reading a custom token (`theme.palette.brand`) needs a cast or `useTheme()`. Report compile errors.
- **Evidence:** `HEAD:packages/react/docs/theming.md:112`

#### THM-011 - manual

- **From:** theme values in style functions are the literal values (`theme.palette.primary.main` is `#006e17`, `theme.space[2]` a length)
- **To:** inside style FUNCTIONS (`styled` callbacks, `Global` styles functions, `components` `styleOverrides`/`variants` callbacks, `systemProps`) the `theme` is a view whose tokens are CSS variable references (`var(--soroush-palette-primary-main)`); `useTheme()` and `useStyle`'s `getStyles(theme)` still give the real values; `breakpoints`, `components`, `defaults`, `transitions`, `sizes`, `typography`, `layout` are real values in both
- **How:** See STY-012 (the same item seen from the theme side): string concatenation and arithmetic on tokens inside style functions.
- **2.2.0 fixtures:** 2 occurrence(s) in 2 file(s) - docs-app 2; e.g. 2.2.0:apps/docs/src/common/Footer/Footer.tsx:34, 2.2.0:apps/docs/src/common/Search/SearchDialog.tsx:44
- **Evidence:** `HEAD:packages/react/src/style/engine.ts:19`, `HEAD:packages/react/docs/style.md:40`, `HEAD:packages/react/src/theme/hooks/useTheme.ts:8`

#### THM-012 - mechanical

- **From:** a piece of a theme typed with a key of the theme: `const layout: Theme['layout'] = { ... }`, then given to `createTheme`
- **To:** the type of that scale, from `@gild-ui/core/theme`: `const layout: ThemeLayout = { ... }`. `Theme` is the registered theme, so `Theme['layout']` on a value the themes are made of reads the themes' own type, a cycle (`'themes' is referenced directly or indirectly in its own type annotation`), after which TypeScript reads the theme as `any` everywhere
- **How:** In the file the step registers the themes in, and in the files it imports by a relative path, the step rewrites `Theme['<key>']` where it types a value (`const x: Theme['k']`, `satisfies Theme['k']`, inside `Partial<...>` or `Record<...>` too) to the type of the key (`ThemeLayout`, `ThemePalette`, ..., `string` or `number[]` for a plain key), adds the types to the import of `@gild-ui/core/theme` and drops `Theme` where nothing else uses it. A parameter typed `Theme['k']`, and `Theme['k']` in any other file, stay: there it reads the app's theme, as it should. A key the theme's shape does not have (one a library or the app adds) is reported.
- **Message:** The themes are registered in this file, so a value typed with a key of `Theme` reads the type of the themes it is part of, which TypeScript cannot work out: type it with the interface you add the key to, or drop the annotation.

#### THM-013 - mechanical

- **From:** `baseTheme`, a complete dark theme: given to `ThemeProvider` or `configure`, its colors read (`baseTheme.palette.primary.main`), or the base of `createTheme(baseTheme, { ... })` that sets a few colors
- **To:** `baseTheme` is the structure of every theme with no color (space, sizes, breakpoints, typography, radii, ...), and the dark theme it was is `darkTheme`; `lightTheme` is new. `createTheme(baseTheme, overrides)` asks for every color group (2026-12-06: an app sets its brand on `lightTheme` or `darkTheme`, or every color itself)
- **How:** Where the file reads `baseTheme` of an old theme path, the step reads `darkTheme` instead, so the app looks the same: the reference and the import (`baseTheme as x` keeps the local name `x`; a shorthand property and a local export keep the name they give). The first argument of a `createTheme` call whose overrides are an object that sets every color group in full - `colorScheme`, `palette` with each of its seven colors and their four shades, `background`, `text`, `border`, `skeleton`, `switch`, `shadow`, `shadows`, `logoFilter`, `portraitBlend`, with no spread or computed key - stays `baseTheme`, and `darkTheme` joins the import when the file reads both. A reference inside a range another edit of the step moves (the value of a `slotProps.list.onKeyDown`) cannot be edited: then the import brings `darkTheme` in under the old local name (`darkTheme as baseTheme`), which a full theme on it builds the same. A re-export (`export { baseTheme } from ...`) stays. Nothing is reported.
- **Evidence:** `2.2.0:packages/design-system/src/theme/themes.ts:1161`, `HEAD:packages/core/src/theme/baseTheme.ts`, `HEAD:packages/core/src/theme/darkTheme.ts`

### styling

#### STY-001 - manual

- **From:** `styled(tag, { name, slot, systemProps, overridesResolver, shouldForwardProp, label, target })`, `styled.div<P>(...)`, template literals
- **To:** same call forms from `@gild-ui/react`, on the new engine
- **How:** Mostly source-compatible (the file diff of `style/styled.ts` is the engine swap only). The step reports uses of Emotion-only members: `.withComponent(`, `@emotion/babel-plugin`/macro, `label:` used to build selectors, and props functions that return `css` results. Component selectors (`${Other}`) are supported (the styled component is a selector as text).
- **Message:** `.withComponent` is gone: make a second styled component from the same styles, or render this one with the `as` prop.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/style/styled.ts:1`, `HEAD:packages/react/src/style/styled.ts:1`

#### STY-002 - manual

- **From:** `css` from the root (Emotion's: `css`...`` with function interpolations, SerializedStyles used in `styled`, the `css` prop)
- **To:** `css` from `@gild-ui/react`: one style made once, from styles or a tagged template; "a function is a TypeError: there are no props"
- **How:** Report each `css` call/tagged template (file:line). Static ones keep working; any with `${(props) => ...}` or `${theme => ...}` must move into `styled` callbacks or `useStyle`. One shape is edited, the global styles of an app (`const globalLocalStyles = (theme: Theme) => css` over the template `html { font-family: ${theme.fonts.body}; } #root { min-height: 100dvh; }`, given to `<Global styles={[globalLocalStyles, globalStyles]} />`): a top-level `const` arrow of one parameter whose body is a `css` template of plain rules - a selector, then declarations whose values are text and `${theme.a.b}` reads of the parameter - used only in the `styles` of `Global`, becomes `(theme: StyleTheme) => ({ html: { fontFamily: theme.fonts.body }, '#root': { minHeight: '100dvh' } })`, `StyleTheme` imported as a type from `@gild-ui/react` (what `Global` gives a function), and the `css` and `Theme` imports go when nothing else uses them. A template with anything else (an at-rule, a nested rule, a comment, a call such as `${theme.breakpoints.up('lg')}`, `!important`) is reported.
- **Message:** `css` builds one static style now, and a function inside it (`${(props) => ...}`, `${(theme) => ...}`) throws a TypeError: move a style that reads props or the theme into a `styled` callback, or into a `StyleSheet.create((theme) => ...)` sheet read with `useStyle`. A `css` with no function in it works as before.
- **2.2.0 fixtures:** 1 occurrence(s) in 1 file(s) - docs-app 1; e.g. 2.2.0:apps/docs/src/theme/GlobalStyles.tsx:10
- **Evidence:** `2.2.0:packages/design-system/src/index.ts:6`, `HEAD:packages/react/src/entries/css.ts:1`

#### STY-003 - manual

- **From:** `keyframes`...`` (Emotion: a template returning an object with `.name`, usable in `animation:` strings and `css`)
- **To:** `keyframes(steps | (theme) => steps | template)` returning the engine's `Keyframes`
- **How:** Template usage is supported, and interpolating the value (`animation: ${spin} 1s` in `styled`/`css`) works as before: the value is the animation's name, a string. What broke is reading a member of it: the step reports each `.name`, `.styles` or `.anim` read of a value a `keyframes` call made.
- **Message:** `keyframes` returns the animation's name now, a string, so it has no `name`, `styles` or `anim`: use the value itself (`animation: ${spin} 1s`).
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/index.ts:6`, `HEAD:packages/react/src/entries/keyframes.ts:1`

#### STY-004 - manual

- **From:** `css` JSX prop (works in 2.2.0 only when the app sets `jsxImportSource: "@emotion/react"` or the Emotion Babel preset; one README example shows it)
- **To:** no `css` prop in the engine: use `styled`, `useStyle` or `css()` + `className`
- **How:** Report `css={...}` attributes, `/** @jsxImportSource @emotion/react */` pragmas and `jsxImportSource` in tsconfig/Babel/Vite config (remove it). Also: `packages/react/docs/style.md` still shows `<View css={styles}>` - see the question in the report.
- **Message:** There is no `css` prop now: move the style into an entry of `StyleSheet.create` and pass it as `style` (a value that changes with props or state goes to a style prop of the component, or to `useStyleValue`). Make an HTML element a `styled` one.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/Paper/README.md:39`, `HEAD:packages/react/docs/style.md:26`, `HEAD:packages/react/src/Paper/README.md:41`

#### STY-005 - manual

- **From:** default DOM-prop filtering of Emotion's `styled` for tags (`@emotion/is-prop-valid`)
- **To:** the engine's own filter (`@umber-style/is-prop-valid`); `createShouldForwardProp([...props, ...])` from styled-system is unchanged
- **How:** Report `styled(` roots with custom props and no `shouldForwardProp`; verify no unknown attribute reaches the DOM (React warns in development). styled-system 6.0.2+ also dropped its peer `@emotion/is-prop-valid`.
- **Message:** The filter that keeps a styled element's own props off the DOM is a new one: check that none of these props reaches the element (React warns in development), or give `shouldForwardProp`, made with `createShouldForwardProp` of `@soroush.tech/styled-system/should-forward-prop`.
- **Evidence:** `npm @soroush.tech/design-system@2.2.0:package.json:732`, `HEAD:packages/react/package.json:944`

#### STY-006 - mechanical

- **From:** `useStyle` and `Global` + `globalStyles`
- **To:** same API (`Global`'s `styles` is an object or `(theme) => object`; `<Global styles={globalStyles} />` unchanged); `Global` must be inside `ThemeProvider` as before
- **How:** Only the import changes (IMP-STYLE, IMP-ENGINE-GLOBAL, IMP-ENGINE). Nothing else to edit.
- **2.2.0 fixtures:** 2 occurrence(s) in 2 file(s) - docs-app 1, mcp + plugin 1; e.g. 2.2.0:apps/docs/src/theme/GlobalStyles.tsx:36, 2.2.0:plugins/soroush-design-system/skills/soroush-design-system/references/providers.tsx:52
- **Evidence:** `2.2.0:packages/design-system/src/theme/emotion.ts:20`, `HEAD:packages/react/docs/engine.md:3`

#### STY-011 - manual

- **From:** tests, CSS and e2e that select Emotion's output: `css-<hash>-<Label>` classes, `[class^="css-"]`, `style[data-emotion]`, helpers that read `data-emotion` ids
- **To:** classes `soroush-<hash>` (prefix = cache key); style elements `<style data-style="soroush">` (client), `<style data-precedence="soroush" data-href=...>` or `data-umber-registry` (server); tokens as `--soroush-<scale>-<key>` on `:root`
- **How:** Report matching selectors/strings (file:line). The user rewrites them to the new prefix or to roles/test ids.
- **Message:** This line reads what the previous engine wrote: a `css-<hash>` class or one of its style elements. Gild UI writes `soroush-<hash>` classes and `<style data-style="soroush">`: find the element by its role or a test id instead.
- **2.2.0 fixtures:** 3 occurrence(s) in 2 file(s) - docs-app 2, mcp + plugin 1; e.g. 2.2.0:apps/docs/src/renderer/+onRenderHtml.test.tsx:6, 2.2.0:apps/docs/src/renderer/+onRenderHtml.test.tsx:28, 2.2.0:plugins/soroush-design-system/skills/soroush-design-system/references/providers.tsx:38
- **Evidence:** `2.2.0:packages/design-system/docs/consumer/providers.tsx:38`, `HEAD:packages/react/src/index.server.test.tsx:23`, `HEAD:packages/react/src/style/noValueRepair.spec.tsx:19`

#### STY-012 - manual

- **From:** string/number math on theme values inside style functions: `${theme.palette.primary.main}33` (hex alpha), `-${theme.space[2]}`, `${theme.fontSizes[2]}px`, `theme.space[2] * 2`
- **To:** the `theme` of a style function holds CSS variable references: use `alpha(color, 0.2)`, `negate(length)`, `subtract`, `useStyleValue` from `@gild-ui/react`; arithmetic on a reference is not valid CSS (`useTheme()` outside a style function still returns real values)
- **How:** The step greps template literals that glue a token to a hex pair, a unit or a minus, and arithmetic on `theme.space`/`fontSizes` (heuristic, so it reports; it does not edit), where `theme` is the parameter of a style function: an interpolation or argument of `styled`, `css` or `keyframes`, a sheet of `StyleSheet.create`, `getStyles` of a 2.2.0 `useStyle`, a `css` or `styles` prop. A `theme` of `useTheme()`, or of any other binding, holds real values and is not reported. In 2.2.0 the library itself wrote `${main}1F`; 0.1.0 writes `alpha(main, 0.12)` (hex `1F` = 12.2%).
- **Message:** The theme of a style function holds CSS variables now (`var(--soroush-palette-primary-main)`), so a hex pair, a unit or a minus glued to a token, or arithmetic on it, makes invalid CSS: use `alpha(color, 0.2)` for `${color}33` and `negate(length)` for `-${length}`, both from `@gild-ui/react/css`, and `calc()` for arithmetic.
- **2.2.0 fixtures:** 2 occurrence(s) in 2 file(s) - docs-app 2; e.g. 2.2.0:apps/docs/src/common/Footer/Footer.tsx:34, 2.2.0:apps/docs/src/common/Search/SearchDialog.tsx:44
- **Evidence:** `2.2.0:packages/design-system/src/MenuItem/MenuItem.tsx:169`, `HEAD:packages/react/src/MenuItem/MenuItem.tsx:175`, `HEAD:packages/react/docs/style.md:40`, `HEAD:packages/react/src/style/engine.ts:19`

#### STY-013 - manual

- **From:** `CSSObject` of Emotion (`label`, any selector key, loose values)
- **To:** `CSSObject` = the engine's `WebStyleObject`: no `label`, selectors typed, values may be `AlphaColor`
- **How:** Type-level: report compile errors (e.g. `label` keys).
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/theme/themes.ts:3`, `HEAD:packages/react/src/theme/themes.ts:15`

#### STY-014 - manual

- **From:** direct use of Emotion APIs in the app: `jsx`, `ClassNames`, `Interpolation`, `SerializedStyles`, `useTheme`/`ThemeProvider`/`Global`/`css`/`keyframes` from `@emotion/react`, `styled` from `@emotion/styled`, `createCache`
- **To:** replacements: `styled`, `css`, `keyframes`, `Global`, `useTheme`, `ThemeProvider` from `@gild-ui/react`; `createCache`/`CacheProvider` from `@gild-ui/react/engine`; no equivalent for `jsx`/`ClassNames`/`SerializedStyles`
- **How:** Same detection as IMP-OLD-ENGINE; the step prints the replacement table per imported name.
- **2.2.0 fixtures:** 7 occurrence(s) in 5 file(s) - docs-app 1, story-demo 5, mcp + plugin 1; e.g. 2.2.0:apps/docs/src/demos/scope.ts:2, 2.2.0:packages/story-demo/src/utils/buildDemoModule.test.ts:134, 2.2.0:packages/story-demo/src/utils/buildDemoModule.test.ts:149
- **Evidence:** `2.2.0:packages/design-system/src/theme/emotion.ts:15`, `HEAD:packages/react/src/theme/engine.ts:21`

#### STY-015 - manual (report-only)

- **From:** every style is a class of one stylesheet, per-render values written as inline `style` in some components
- **To:** live values: `useStyleValue` writes one class and changes a CSS variable; the library no longer renders a `style` attribute for them (RangeInput thumbs, LinearProgress bar, Tooltip arrow)
- **How:** Report-only: code or tests asserting `style="left: 40%"` on those elements must assert the CSS variable / computed style instead.
- **Evidence:** `2.2.0:packages/design-system/src/RangeInput/RangeInput.tsx:488`, `HEAD:packages/react/src/RangeInput/RangeInput.tsx:337`, `2.2.0:packages/design-system/src/LinearProgress/LinearProgress.tsx:280`, `HEAD:packages/react/src/LinearProgress/LinearProgress.tsx:279`

### ssr

#### STY-007 - manual

- **From:** Next.js App Router setup of 2.2.0: `Providers` client component with an Emotion registry (`createCache({ key }) ; cache.compat = true ; useServerInsertedHTML`) wrapping `<CacheProvider value={cache}><ThemeProvider theme>`
- **To:** no registry ("no style registry is needed"): the root layout is a server component that calls `setup()` (with `instrumentation.ts` and `instrumentation-client.ts`), whose `configure({ serverTheme })` names the default theme; `providers.tsx` (a client component) renders `ThemeProvider` from `@gild-ui/react/ThemeProvider` with the themes
- **How:** The step reports the registry hook (file:line of `useServerInsertedHTML`/`createCache`) and the `Providers` file, and prints the new setup guide (`packages/react/docs/consumer/setup.md`). Deleting the registry is not safe to automate: the file also holds the app's Global styles and layout wiring.
- **Message:** There is no style registry now: remove this `useServerInsertedHTML` and the cache around it, and render `ThemeProvider` from `@gild-ui/react/ThemeProvider` in your providers. The root layout calls `setup()`. The guide: https://github.com/soroush-tech/gild-ui/blob/main/packages/react/docs/next.md
- **2.2.0 fixtures:** 21 occurrence(s) in 7 file(s) - docs-app 9, mcp + plugin 12; e.g. 2.2.0:apps/docs/src/common/Bootstrap.test.tsx:13, 2.2.0:apps/docs/src/common/Bootstrap.tsx:2, 2.2.0:apps/docs/src/common/Bootstrap.tsx:9
- **Evidence:** `2.2.0:packages/design-system/docs/consumer/providers.tsx:3`, `2.2.0:packages/design-system/docs/consumer/setup.md:34`, `HEAD:packages/react/docs/consumer/providers.tsx:3`, `HEAD:packages/react/docs/consumer/setup.md:32`

#### STY-008 - mechanical

- **From:** critical-CSS extraction with `@emotion/server` (`createEmotionServer(cache).extractCritical`/`createInstance`) over `styleCache`/`CacheProvider` from `/engine` (Vike docs app, Astro, SSG)
- **To:** `styleServer` of `@gild-ui/react/server`: render under `<CacheProvider value={styleCache}>` and extract with `styleServer.extractCriticalToChunks(html)`
- **How:** The standard shape is edited: a default import of the server's `create-instance`, called once with the `styleCache` of `/engine` as the value of a `const` that is destructured into server functions (`const { extractCriticalToChunks, constructStyleTagsFromChunks } = createEmotionServer(styleCache)`) or read by member (`server.extractCriticalToChunks(html)`), and nothing else using the factory. The declaration and the factory's import go, each call reads `styleServer.<name>` imported from `@gild-ui/react/server`, and the `styleCache` import goes when nothing else reads it. The server package is removed from package.json when no file names it after the step (DEP-007); a test that still mocks or imports it keeps it. Every other `@emotion/server` import and `extractCritical*`/`renderStylesToString` call is reported, with the package to remove.
- **Message:** The previous engine's server extraction is replaced by `styleServer` of `@gild-ui/react/server`: render under `<CacheProvider value={styleCache}>` (both from `@gild-ui/react/engine`) and extract with `styleServer.extractCriticalToChunks(html)` and `styleServer.constructStyleTagsFromChunks(chunks)`. It needs no package of its own: once no file imports the previous engine's server package (the one this file imports it from), remove that package from package.json. The guide: https://github.com/soroush-tech/gild-ui/blob/main/packages/react/docs/server.md
- **2.2.0 fixtures:** 2 occurrence(s) in 2 file(s) - docs-app 2; e.g. 2.2.0:apps/docs/src/renderer/+onRenderHtml.test.tsx:20, 2.2.0:apps/docs/src/renderer/+onRenderHtml.tsx:3
- **Evidence:** `2.2.0:packages/design-system/src/engine/index.ts:3`, `2.2.0:apps/docs/src/renderer/+onRenderHtml.tsx:3`, `HEAD:packages/react/docs/engine.md:29`

#### STY-009 - manual

- **From:** `createCache({ key, nonce, speedy, container, prepend, stylisPlugins })` (Emotion) from `/engine`, with `cache.compat`, `cache.insert` patching
- **To:** `createCache` from `@umber-style/cache` (options `key`, `nonce`, `hasStyleMemo`, `hasColorFallbacks`, ...); the library's own `styleCache` has key `soroush`
- **How:** Report each `createCache(` call and any use of `cache.insert/inserted/compat/registered`. Most apps need none of it any more (STY-007). The library's cache also reads the page's script nonce itself, so a custom `nonce` option is usually deletable (STY-010).
- **Message:** `createCache` takes the new engine's options now, and `cache.insert`, `inserted`, `compat` and `registered` are gone. Most apps need no cache of their own: use `styleCache` of `@gild-ui/react/engine`, or remove this cache with the registry around it.
- **2.2.0 fixtures:** 21 occurrence(s) in 7 file(s) - docs-app 9, mcp + plugin 12; e.g. 2.2.0:apps/docs/src/common/Bootstrap.test.tsx:13, 2.2.0:apps/docs/src/common/Bootstrap.tsx:2, 2.2.0:apps/docs/src/common/Bootstrap.tsx:9
- **Evidence:** `2.2.0:packages/design-system/src/engine/styleCache.ts:1`, `HEAD:packages/react/src/engine/styleCache.ts:22`, `2.2.0:packages/design-system/docs/consumer/providers.tsx:5`

#### STY-010 - manual

- **From:** CSP nonce: `createCache({ key, nonce })`
- **To:** the engine reads the page's `script[nonce]` property and puts it on its style element
- **How:** Report `nonce` options on `createCache`; remove them once the page's scripts carry the nonce.
- **Message:** The engine reads the nonce of the page's scripts (`script[nonce]`) and puts it on its style element: remove this `nonce` option once your scripts carry the nonce.
- **Evidence:** `2.2.0:packages/design-system/docs/consumer/setup.md:41`, `HEAD:packages/react/src/engine/styleCache.ts:26`

### dependencies

#### DEP-001 - mechanical

- **From:** `@soroush.tech/design-system` `^2.2.0` in dependencies / devDependencies / peerDependencies
- **To:** `@gild-ui/react` `^0.1.0` and `@gild-ui/core` `^0.1.0` (core is needed by any app that imports `createTheme`, `baseTheme`, `defineThemes` or the `Theme` types)
- **How:** package.json edit in every workspace package that imports the old name (the step adds `@gild-ui/core` only when an import resolves to it); lockfile left to the user's package manager.
- **2.2.0 fixtures:** 7 occurrence(s) in 4 file(s) - docs-app 1, lab 2, story-demo 2, markdown package 2; e.g. 2.2.0:apps/docs/package.json, 2.2.0:packages/lab/package.json, 2.2.0:packages/story-demo/package.json
- **Evidence:** `npm @soroush.tech/design-system@2.2.0:package.json:2`, `HEAD:packages/react/package.json:939`

#### DEP-002 - mechanical

- **From:** `@emotion/react`, `@emotion/styled`, `@emotion/cache`, `@emotion/css`, `@emotion/server` (direct dependencies of the app, or transitive through 2.2.0: `@emotion/cache`, `@emotion/react`, `@emotion/styled`)
- **To:** removed; the engine is `@umber-style/*` (a dependency of `@gild-ui/react`, not added by the app)
- **How:** package.json edit: remove each `@emotion/*` entry once no import of it remains (IMP-OLD-ENGINE/STY-014 must be empty, else the step reports and leaves it).
- **2.2.0 fixtures:** 3 occurrence(s) in 2 file(s) - docs-app 2, story-demo 1; e.g. 2.2.0:apps/docs/package.json, 2.2.0:packages/story-demo/package.json
- **Evidence:** `npm @soroush.tech/design-system@2.2.0:package.json:730`, `HEAD:packages/react/package.json:942`

#### DEP-003 - mechanical

- **From:** `@soroush.tech/markdown` `^1.3.0` (peer: `@soroush.tech/design-system ^1.3.3 || ^2.0.0`, `react ^18 || ^19`)
- **To:** `@gild-ui/react-markdown` `^0.1.0` (peer: `@gild-ui/react`, `react ^19.2.8`, `react-dom ^19.2.8`)
- **How:** package.json edit (dependency name + version; peers of a library that wraps it).
- **Message:** migrate changes no peer range: it is a promise to the apps that install this package.
- **2.2.0 fixtures:** 3 occurrence(s) in 2 file(s) - docs-app 1, story-demo 2; e.g. 2.2.0:apps/docs/package.json, 2.2.0:packages/story-demo/package.json
- **Evidence:** `npm @soroush.tech/markdown@1.3.0:package.json:68`, `HEAD:packages/react-markdown/package.json:159`

#### DEP-004 - mechanical

- **From:** `@soroush.tech/hooks` (private workspace package)
- **To:** `@gild-ui/hooks` `^0.1.0`
- **How:** package.json edit; workspace consumers only.
- **2.2.0 fixtures:** 4 occurrence(s) in 3 file(s) - docs-app 1, story-demo 2, markdown package 1; e.g. 2.2.0:apps/docs/package.json, 2.2.0:packages/story-demo/package.json, 2.2.0:packages/markdown/package.json
- **Evidence:** `2.2.0:packages/hooks/package.json:3`, `HEAD:packages/react-hooks/package.json:2`

#### DEP-005 - mechanical

- **From:** `@soroush.tech/styled-system` as a transitive dependency (`^6.0.1`), reached through the design system's root re-export
- **To:** a direct dependency, at the version `@gild-ui/react` depends on (`^6.1.0`), of any app that imports style-prop functions or `should-forward-prop` (the new root re-exports nothing); styled-system 6.0.2+ replaced its `@emotion/is-prop-valid` peer with a dependency on `@umber-style/is-prop-valid`
- **How:** package.json edit, added when IMP-ROOT-SS or IMP-ROOT-SP rewrote an import, or when the step writes the opt-out of the style props (THM-006). An app that lists the package already gets the version `@gild-ui/react` depends on where its own is lower, in its own range style (an exact version stays exact), so the app and Gild UI share one copy and its registration.
- **Evidence:** `npm @soroush.tech/design-system@2.2.0:package.json:4`, `HEAD:packages/react/package.json:941`

#### DEP-006 - manual

- **From:** peers `react ^18.0.0 || ^19.0.0`, `react-dom ^18.0.0 || ^19.0.0`
- **To:** peers `react ^19.2.8`, `react-dom ^19.2.8` (also core: none; hooks: `react ^19.2.8`)
- **How:** The step reads the app's `react` range and reports below 19.2.8; upgrading React is the user's change (then the version range in package.json is a mechanical edit).
- **Message:** Gild UI needs React 19.2.8 or later. migrate raises `react` and `react-dom` in the dependencies, never a pin: change this one by hand.
- **Evidence:** `npm @soroush.tech/design-system@2.2.0:package.json:7`, `HEAD:packages/react/package.json:947`

#### DEP-007 - manual

- **From:** (none) server-side style extraction used `@emotion/server`
- **To:** nothing to add: `@gild-ui/react/server` extracts the styles (non-Next SSR/SSG), and the Next App Router needs nothing
- **How:** Together with STY-008; the app adds no package, and the step takes `@emotion/server` out of its dependencies once no file names it, which a reported STY-008 asks the person to do.
- **Evidence:** `HEAD:packages/react/docs/engine.md:29`

#### DEP-008 - manual

- **From:** the `design-system` command of the 2.2.0 package (`bin: { "design-system": "./dist/bin.mjs" }`, `npx @soroush.tech/design-system init`; and its dependency `@soroush.design/cli 0.1.0`)
- **To:** the package has no command and installs none; `npx @soroush.design/cli init` / `create` (bin `soroush-design`)
- **How:** Report package.json scripts and docs that call `design-system init`. Init-written files carry the marker `// Set up by @soroush.tech/design-system init.` (the step can find them by it) and use the old imports, so IMP-* and STY-007 apply to them.
- **Message:** The design system has no command now: the command line is `npx @soroush.design/cli` (`init`, `create`, `migrate`).
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `npm @soroush.tech/design-system@2.2.0:package.json:30`, `2.2.0:packages/design-system/src/bin.ts:2`, `2.2.0:packages/cli/src/templates/templates.ts:2`, `HEAD:packages/react/release-notes/0.1.0.md:98`

#### DEP-009 - manual

- **From:** tsconfig/Babel/Vite settings for Emotion (`jsxImportSource: "@emotion/react"`, `@emotion/babel-plugin`, `@emotion/babel-preset-css-prop`)
- **To:** removed (a React 19 app with the standard `react-jsx` runtime)
- **How:** Report each config file and line (same detection as STY-004). A setting in a `//` or `#` comment (`//"jsxImportSource": "@emotion/react"` in a tsconfig) is off and not reported; a `@jsxImportSource` pragma is reported in any comment, as Babel reads it from a line comment too.
- **Message:** This line sets up the previous styling engine (its JSX import source, its Babel plugin or its Jest serializer): remove it. Gild UI needs the standard `react-jsx` runtime and no plugin.
- **2.2.0 fixtures:** 0 occurrence(s) in 0 file(s)
- **Evidence:** `2.2.0:packages/design-system/src/Paper/README.md:39`

#### DEP-010 - mechanical

- **From:** `jsdom` of the app's unit tests, any version (2.2.0 injected plain rules)
- **To:** `jsdom` `^31.0.1`: the styles are in cascade layers (`@layer`) and the theme is CSS variables, which `getComputedStyle` and `toHaveStyle` read from jsdom 31 on; an older jsdom applies no rule inside a layer
- **How:** package.json edit: `jsdom` set to `^31.0.1` where the app lists it below 31.0.0. jsdom 31 applies `@media` rules at its fixed window of 1024px, which jsdom 29 did not, so a test that queries an element a media query shows or hides may find a different one or none, and may need `{ hidden: true }` (the list of what to check once the app runs, which the step's follow-up line links).
- **Evidence:** `HEAD:packages/react/docs/testing.md:27`, `HEAD:packages/react/package.json:1009`

### output

#### OUT-001 - manual (report-only)

- **From:** class names `css-<hash>` (Emotion's default cache) or `<key>-<hash>` under a custom cache (`dc-` in the init starter)
- **To:** `soroush-<hash>` (+ the theme/scope classes `soroush-theme-*`, `soroush-scope`)
- **How:** Report-only: the step cannot edit a rendered result; it lists the files that assert on it. Same detection as STY-011.
- **2.2.0 fixtures:** 3 occurrence(s) in 2 file(s) - docs-app 2, mcp + plugin 1; e.g. 2.2.0:apps/docs/src/renderer/+onRenderHtml.test.tsx:6, 2.2.0:apps/docs/src/renderer/+onRenderHtml.test.tsx:28, 2.2.0:plugins/soroush-design-system/skills/soroush-design-system/references/providers.tsx:38
- **Evidence:** `HEAD:packages/react/src/index.server.test.tsx:23`, `HEAD:packages/react/src/style/configuredOnImport.test.tsx:43`

#### OUT-002 - manual (report-only)

- **From:** `<style data-emotion="css <ids>">` elements (inserted at runtime, or by the Next registry / `@emotion/server`)
- **To:** `<style data-style="soroush">` on the client; on the server `<style data-precedence="soroush" data-href="...">` (React 19 hoisting) or, from a `StyleRegistry`, `<style data-umber="soroush ..." data-umber-registry>`; the style element carries the page's nonce
- **How:** Report-only: the step cannot edit a rendered result; it lists the files that assert on it.
- **2.2.0 fixtures:** 3 occurrence(s) in 2 file(s) - docs-app 2, mcp + plugin 1; e.g. 2.2.0:apps/docs/src/renderer/+onRenderHtml.test.tsx:6, 2.2.0:apps/docs/src/renderer/+onRenderHtml.test.tsx:28, 2.2.0:plugins/soroush-design-system/skills/soroush-design-system/references/providers.tsx:38
- **Evidence:** `HEAD:packages/react/src/style/noValueRepair.spec.tsx:19`, `2.2.0:packages/design-system/docs/consumer/providers.tsx:38`

#### OUT-003 - manual (report-only)

- **From:** theme values inlined as literals in every rule (hex, rem), switching theme = new classes
- **To:** every token a CSS variable `--soroush-<scale>-<key>`, declared on `:root` by the outermost `ThemeProvider` (which renders no element); a theme switch rewrites that one rule
- **How:** Report-only: the step cannot edit a rendered result; it lists the files that assert on it.
- **Evidence:** `HEAD:packages/react/src/ButtonGroup/ButtonGroup.test.tsx:155`, `HEAD:packages/react/release-notes/0.1.0.md:80`

#### OUT-004 - manual (report-only)

- **From:** a nested `ThemeProvider` / `LayoutProvider` rendered no element
- **To:** a nested provider renders a wrapper (`div` by default) with the theme class and the scope class (`display: contents`); `LayoutProvider` is one of them
- **How:** Report-only: the step cannot edit a rendered result; it lists the files that assert on it. Selectors like `parent > child` across a nested provider, and `:nth-child` counts, can change.
- **Message:** This LayoutProvider renders a wrapper element now (`display: contents`, with the theme and scope classes): a selector across it (`parent > child`) or a count (`:nth-child`) in your CSS or tests may need to take it into account.
- **Evidence:** `2.2.0:packages/design-system/src/theme/LayoutProvider.tsx:3`, `HEAD:packages/react/src/theme/LayoutProvider.tsx:4`

#### OUT-005 - manual (report-only)

- **From:** `Portal` children rendered as given
- **To:** `Portal` children are wrapped in `ThemeScope`, which re-renders the nested provider's wrapper around content moved to `document.body` (nothing under the outermost provider)
- **How:** Report-only: the step cannot edit a rendered result; it lists the files that assert on it.
- **Message:** What this Portal renders is wrapped in an element of the theme now (`display: contents`) in `document.body`: a test or a selector that reads its children directly may need to take the wrapper into account.
- **Evidence:** `2.2.0:packages/design-system/src/Portal/Portal.tsx:2`, `HEAD:packages/react/src/Portal/Portal.tsx:3`

#### OUT-006 - manual (report-only)

- **From:** opacity as a hex suffix (`${main}1F`, `#RRGGBBAA`), computed in JS
- **To:** `alpha(color, opacity)` written as `color-mix(in srgb, <color> N%, transparent)`, no solid fallback
- **How:** Report-only: the step cannot edit a rendered result; it lists the files that assert on it. Colours of hovers, outlines and selected states in Tabs, Menu, MenuItem, NumberInput, Breadcrumbs, RangeInput match to the nearest percent; a browser without `color-mix()` drops the tint.
- **Evidence:** `2.2.0:packages/design-system/src/Tabs/Tab/Tab.tsx:344`, `HEAD:packages/react/src/Tabs/Tab/Tab.tsx:350`, `HEAD:packages/react/src/engine/styleCache.ts:10`

#### OUT-007 - manual (report-only)

- **From:** `theme.text.inherit` = `inherit` written as a CSS variable (took the parent's variable: nothing; only `color` worked, by inheritance)
- **To:** the engine writes the keyword itself (`modes: { 'text.inherit': 'raw' }`): `background-color: inherit` etc. now work
- **How:** Report-only: the step cannot edit a rendered result; it lists the files that assert on it.
- **Evidence:** `HEAD:packages/react/src/style/engine.ts:16`, `HEAD:packages/react/release-notes/0.1.0.md:91`

#### OUT-008 - manual (report-only)

- **From:** bundles without module directives
- **To:** `'use client'` is on the interactive components (162 source files under packages/react/src), the static ones have none, so a server component can import any of them
- **How:** Report-only: the step cannot edit a rendered result; it lists the files that assert on it. An app that imported a component into a server component and relied on it failing is not a case; a class component that extended a design-system component is.
- **Evidence:** `HEAD:packages/react/src/Tooltip/Tooltip.tsx:1`, `HEAD:packages/react/release-notes/0.1.0.md:99`

## 8. Sanity pass: what the 2.2.0 consumers touch

At the 2.2.0 tag the repository holds no "starters" as such: the CLI's `init` wrote files from `packages/cli/src/templates/templates.ts` (a themes module, a providers module; marker `// Set up by @soroush.tech/design-system init.`), and `packages/cli/type-tests/init` is the app that compiles them. The three starters (`astro`, `react-router`, `vike` under `packages/cli/templates`) exist only on HEAD, written against the new packages, so they are not fixtures for this step. Consumers scanned at the tag:

| Scope                                        | Files scanned | Imports from the 3 old packages (specifiers) | Import declarations touched |
| -------------------------------------------- | ------------: | -------------------------------------------: | --------------------------: |
| docs-app (apps/docs, code)                   |           282 |                                          154 |                         118 |
| docs content (md/mdx fences)                 |             2 |                                           10 |                           6 |
| cli init templates + type-test app           |             8 |                                           13 |                           9 |
| lab                                          |             9 |                                            4 |                           3 |
| story-demo                                   |            65 |                                          131 |                          60 |
| mcp + plugin                                 |            46 |                                          197 |                          23 |
| markdown package (consumer of design-system) |            62 |                                          108 |                          63 |
| hooks package                                |             6 |                                            0 |                           0 |

Occurrences per item (scope columns: docs-app / docs content / cli / lab / story-demo / mcp+plugin / markdown / hooks):

| Item               | Total | Files | By scope                                                             |
| ------------------ | ----: | ----: | -------------------------------------------------------------------- |
| IMP-COMP           |   196 |    59 | docs-app 94, docs 3, cli 1, lab 2, story-demo 29, mcp 7, markdown 60 |
| IMP-ROOT-SS        |     6 |     6 | docs-app 6                                                           |
| IMP-ROOT-SP        |     1 |     1 | docs-app 1                                                           |
| IMP-ROOT-STYLING   |    27 |    16 | docs-app 8, docs 2, lab 1, story-demo 1, mcp 9, markdown 6           |
| IMP-ROOT-TYPES     |     9 |     8 | docs-app 3, mcp 3, markdown 3                                        |
| IMP-THEME-CORE     |    43 |    23 | docs-app 2, docs 4, cli 6, story-demo 16, mcp 2, markdown 13         |
| IMP-THEME-REACT    |    32 |    31 | docs-app 9, docs 1, cli 2, story-demo 10, mcp 1, markdown 9          |
| IMP-ENGINE-GLOBAL  |     4 |     4 | docs-app 1, cli 2, mcp 1                                             |
| IMP-ENGINE         |     7 |     6 | docs-app 4, cli 2, mcp 1                                             |
| IMP-UTILS          |     9 |     7 | docs-app 6, mcp 3                                                    |
| IMP-MD             |    12 |    12 | docs-app 4, story-demo 8                                             |
| IMP-HOOKS          |     2 |     2 | story-demo 1, markdown 1                                             |
| IMP-UNTESTED-PATHS |    11 |    10 | docs-app 2, lab 1, story-demo 1, markdown 7                          |
| IMP-DYNAMIC        |     1 |     1 | docs-app 1                                                           |
| IMP-OLD-ENGINE        |     9 |     7 | docs-app 3, story-demo 5, mcp 1                                      |
| THM-001            |     5 |     3 | docs-app 2, mcp 2, markdown 1                                        |
| THM-002            |     1 |     1 | mcp 1                                                                |
| THM-003            |     4 |     2 | docs-app 2, mcp 2                                                    |
| THM-004            |     5 |     5 | cli 3, markdown 2                                                    |
| THM-005            |     9 |     3 | markdown 9                                                           |
| THM-011            |     2 |     2 | docs-app 2                                                           |
| STY-002            |     1 |     1 | docs-app 1                                                           |
| STY-006            |     2 |     2 | docs-app 1, mcp 1                                                    |
| STY-007            |    21 |     7 | docs-app 9, mcp 12                                                   |
| STY-008            |     2 |     2 | docs-app 2                                                           |
| STY-009            |    21 |     7 | docs-app 9, mcp 12                                                   |
| STY-011            |     3 |     2 | docs-app 2, mcp 1                                                    |
| STY-012            |     2 |     2 | docs-app 2                                                           |
| STY-014            |     7 |     5 | docs-app 1, story-demo 5, mcp 1                                      |
| DEP-001            |     7 |     4 | docs-app 1, lab 2, story-demo 2, markdown 2                          |
| DEP-002            |     3 |     2 | docs-app 2, story-demo 1                                             |
| DEP-003            |     3 |     2 | docs-app 1, story-demo 2                                             |
| DEP-004            |     4 |     3 | docs-app 1, story-demo 2, markdown 1                                 |
| OUT-001            |     3 |     2 | docs-app 2, mcp 1                                                    |
| OUT-002            |     3 |     2 | docs-app 2, mcp 1                                                    |

Items detectable by the scan with **no occurrence** in any fixture (so the step's tests need a synthetic fixture for them): IMP-THEME-OWNERSTATE, IMP-THEME-BREAKPOINTS, IMP-STYLE, IMP-TESTING, IMP-CATALOG, IMP-MD-CONTEXT, EXP-001, EXP-002, EXP-003, EXP-004, CMP-001, CMP-005, STY-001, STY-003, STY-004, STY-013, DEP-008, DEP-009. Items with no scan rule (type-level or not detectable in source): CMP-002, CMP-003, CMP-004, CMP-006, THM-006, THM-007, SET-001, SET-002, SET-003, SET-004, THM-008, THM-009, THM-010, STY-005, STY-010, STY-015, DEP-005, DEP-006, DEP-007, OUT-003, OUT-004, OUT-005, OUT-006, OUT-007, OUT-008.

Notable fixtures: `apps/docs/src/theme/themes.ts` (two `createTheme` calls with `components`, annotated `: Theme`), `apps/docs/src/renderer/+onRenderHtml.tsx` (+ test: `@emotion/server/create-instance`, `data-emotion`, `styleCache`), `apps/docs/src/theme/GlobalStyles.tsx` (`Global`, `css`), `apps/docs/src/common/Bootstrap.tsx` (`CacheProvider`), `packages/design-system/docs/consumer/providers.tsx` and `theme.ts` (the Next registry and the brand themes: also copied under `plugins/soroush-design-system/skills/.../references/`), `packages/markdown` (a library augmenting `ThemeComponents` and `Theme` with `declare module`), `packages/cli/src/templates/templates.ts` (the init output).

## 9. Method and limits

- Names and prop types come from the compiler over published declarations (old) and sources (new), with `@types/react`, `@umber-style/*` 0.8.0 and `@soroush.tech/styled-system` 6.0.3 resolved from the repo's store; "own" props are those declared in the package itself, so React/HTML attribute sets and style-prop sets are compared by name only (no difference found).
- Defaults come from the catalogs (declarative) and from parameter-destructuring initializers; a default computed elsewhere (`themeDefault(theme, key, fallback)`) is the same function on both sides.
- Behaviour is read from the diff of the component sources (imports and engine mechanics aside). Runtime/visual differences (pixel output) belong to the deferred measurement part and are not claimed here.
- The scan is lexical/AST on the tag's files, not a type-check; template-glue and arithmetic detections are heuristics.
