# Packages

Conventions for everything under `packages/` - the workspace's shared code. Most packages are framework-agnostic tooling; `react` (`@gild-ui/react`) is Gild UI for React - the components, the theme's provider and hooks, and the styling system - `hooks` its hooks, and `react-markdown` a companion React library that builds on it (a headless markdown editor/renderer). The component packages follow [`react/design-system.md`](./react/design-system.md) for component conventions - the `react-markdown` package's specifics are in [`react-markdown/markdown.md`](./react-markdown/markdown.md). Each folder is its own pnpm package, globbed by `packages/*` in `pnpm-workspace.yaml` and consumed by apps (and by each other) via `workspace:*`.

For a plain-English overview of what currently lives here, see [`README.md`](./README.md).

---

## What belongs here

`packages/` is for **shared, app-agnostic code** - framework-agnostic tooling (lint config, Vite plugins), shared schemas, generic utilities.

| Belongs in `packages/`                           | Belongs elsewhere                                             |
| ------------------------------------------------ | ------------------------------------------------------------- |
| A Vite plugin reusable across builds             | App-specific sections/pages/hooks → `apps/web/src/`           |
| The shared oxlint base                           | App-specific composed UI → `apps/web/src/common\|section`     |
| UI primitives (`Flex`, `View`) → `react`         | A single-consumer, app-coupled component → keep it in the app |
| A schema/util shared by two members or published | A single-consumer, app-coupled helper → keep it in the app    |

**A package is justified only when** it is (a) reused by more than one member, or (b) intended to be published on its own. Until then, keep the code in the app - don't pre-extract.

---

## Folder structure

Directory name == package name **minus its scope**: `@gild-ui/react-markdown` is `packages/react-markdown`.

```
packages/
  package-name/
    src/
      index.ts            ← single entry: the plugin/util + its exported types
      index.test.ts       ← co-located unit tests (100% coverage - required)
    package.json          ← `imports` holds `#src/*` (and `#root/*`), the package's own files
    tsconfig.json         ← bundler resolution, noEmit; NOT in the root solution; `paths` holds `#contract/*`
    .oxlintrc.json        ← extends @soroush.tech/eslint-config's base + env
    vitest.config.ts      ← v8 coverage, reporter ['text', 'lcov'], 100% thresholds
    tsdown.config.ts      ← publishable packages only
    README.md             ← usage docs (publishable packages)
    LICENSE               ← publishable packages
```

Keep the **public API in `index.ts`** (the single entry); extract internal helpers into sibling modules (`filters.ts`, `collector.ts`, ...) with co-located `*.test.ts` only once the entry file grows unwieldy - don't pre-split a small, well-factored file. The app-level "one file per helper" rule (CLAUDE.md "Logic & data co-location") is scoped to `common`/`section`/`pages` components, not packages: a package's job is to present one clear entry, so internal structure is an optimization for size, not a default. When `index.ts` does re-export a sibling barrel-style, follow the `export *` rule in the `code-style` skill.

---

## Naming & scope

- The UI packages are scoped **`@gild-ui/*`**, private ones included (`@gild-ui/docs-content`, `story-demo`, `lab`, `contract`). The MCP server, `@gild-ui/mcp`, and the command line, `@gild-ui/cli`, are in the scope too, at the family's version (the server joined the family at 0.4.0, since each release updates the docs it serves) (it was `@soroush.design/cli` up to 0.3.2). The docs app stays `@soroush.design/docs`. The exceptions: **`@soroush.tech/ui-spec`**, which keeps its name and is not edited; and **`@soroush.tech/eslint-config`**, which keeps its name because `ui-spec` lists it as a `workspace:*` dev dependency and renaming it would edit `ui-spec`. A new UI package takes the `@gild-ui` scope (apps are not - `apps/web` stays `@soroush/web`).
- A Vite plugin's internal `name` field **must equal its package name minus the scope** (`vite-plugin-watch`), so build logs read `[vite-plugin-watch]`. Keep the directory, package name, and plugin `name` in sync.

---

## The Gild UI family

The layout of the UI packages ([#114](https://github.com/soroush-tech/gild-ui/issues/114),
[#157](https://github.com/soroush-tech/gild-ui/issues/157)). A package is separate only when it
is **shared by platforms**, **brings third-party dependencies** an app should not be forced to
install, or is **meant to be used without Gild UI**. Packages never re-export each other,
so every name has one path.

| Package                          | Holds                                                                                                                                                                                                                             | An app writes                                |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `@gild-ui/core`                  | What every platform shares and needs no framework: the theme, tokens, `createTheme`, the themes, breakpoints, the catalog                                                                                                         | `@gild-ui/core/theme`                        |
| `@gild-ui/hooks`                 | General hooks, one subpath each, usable without Gild UI                                                                                                                                                                           | `@gild-ui/hooks/useDebounce`                 |
| `@gild-ui/react`                 | The components (one subpath each) and the styling system: `ThemeProvider`, `useTheme`, `styled`, `Global`, ...                                                                                                                    | `@gild-ui/react/Button`, `.../useTheme`      |
| `@gild-ui/react-markdown`        | The markdown editor and renderer, with its third-party libraries; a peer of `@gild-ui/react`                                                                                                                                      | `@gild-ui/react-markdown/Editor`             |
| `@gild-ui/react-native`          | The same components, props and themes as `@gild-ui/react`, drawn with the views of iOS and Android                                                                                                                                | `@gild-ui/react-native/Button`               |
| `@gild-ui/vue`                   | The same components, props and themes as `@gild-ui/react`, as Vue components                                                                                                                                                      | `@gild-ui/vue/Button`                        |
| `@gild-ui/react-native-markdown` | The markdown viewers (`Preview`, `CodeBlock`) of `@gild-ui/react-markdown`, as native views and texts; a peer of `@gild-ui/react-native`                                                                                          | `@gild-ui/react-native-markdown/Preview`     |
| `@gild-ui/react-hybrid`          | The components, props and themes of `@gild-ui/react` written once, for the web and React Native; the app's bundler picks the build                                                                                                | `@gild-ui/react-hybrid/View`                 |
| `@gild-ui/vue-markdown`          | The markdown viewers (`Preview`, `CodeBlock`) of `@gild-ui/react-markdown`, in Vue; a peer of `@gild-ui/vue`                                                                                                                      | `@gild-ui/vue-markdown/Preview`              |
| `@gild-ui/next`                  | `StyleRegistry`, the style registry of the Next.js App Router, and the compiler for Turbopack (`withGild` at `/config`, `compiled` at `/runtime`), from UmberStyle; `next`, `@gild-ui/react` and an optional `vite` are its peers | `@gild-ui/next`, `.../config`, `.../runtime` |
| `@gild-ui/nuxt`                  | The Nuxt module of `@gild-ui/vue`: each page styled in its first HTML, the theme script and the theme cookies (`themeCookie` at `/cookie`), from UmberStyle; `nuxt`, `@gild-ui/vue`, `vue` and an optional `vite` are its peers   | `@gild-ui/nuxt`, `.../cookie`                |
| `@gild-ui/vite-react`            | The build-time compiler for Vite: `gild()`, and `compiled`, `leaveOut` at `/runtime`, from UmberStyle; `vite` and `@gild-ui/react` are its peers                                                                                  | `@gild-ui/vite-react`, `.../runtime`         |
| `@gild-ui/vite-vue`              | The same compiler for `@gild-ui/vue`; `vite` and `@gild-ui/vue` are its peers                                                                                                                                                     | `@gild-ui/vite-vue`, `.../runtime`           |

A scope on npm has one level, so a package of a platform is named `@gild-ui/<platform>-<name>`,
never `@gild-ui/react/markdown`. Later packages repeat the pattern (`react-charts`). `@gild-ui/cli`, the command line, sets the family up and moves an app between its versions without being one of its libraries, and `@gild-ui/mcp`, the MCP server, serves the components of the family without being one of its libraries.
`@soroush.tech/styled-system` is not a package of this repository: it lives in
[`soroush-tech/styled-system`](https://github.com/soroush-tech/styled-system), and the packages here
depend on it from npm.

**A new package is justified by what it depends on**, not by size: `react-markdown` brings an editor
and a diagram library, and an app that wants buttons should not install either. Components are
**not** split into a package each - subpath imports already load only what is used.

### One version: the lockstep set

`@gild-ui/core`, `@gild-ui/shared`, `@gild-ui/hooks`, `@gild-ui/react-core`, `@gild-ui/react`, `@gild-ui/react-markdown`, `@gild-ui/react-native`,
`@gild-ui/react-native-markdown`, `@gild-ui/react-hybrid`, `@gild-ui/vue`, `@gild-ui/vue-markdown`, `@gild-ui/next`, `@gild-ui/nuxt`, `@gild-ui/vite-react` and `@gild-ui/vite-vue` are one product, and `@gild-ui/mcp`, the MCP server that serves their docs, and `@gild-ui/cli`, the command line that sets them up and moves an app between their versions, are released with them: they share **one version** and are published
together ([#159](https://github.com/soroush-tech/gild-ui/issues/159)), so an app never has to
match a version of one to another. The list is the `lockstep` array of the root `package.json`, the
one place the guard, the publish workflow and this page agree on. `@soroush.tech/ui-spec` keeps a version of its own. `ui-spec` is also listed in the root `package.json`'s `publishAlone`, so a dispatch of `all` leaves it out: it is released only when dispatched by name. The MCP server joined it at 0.4.0 (2026-12-27), since every release updates the docs it serves. The command line joined the set at 0.3.0 (2026-12-19), so the version that installs Gild UI and moves an app to it is the version it installs; it is last in the list, so a run publishes it after the packages it installs.

- **A change to any of them bumps all of them**, with one release-notes file each (an unchanged
  package says so in a line).
- **The guard.** `pnpm check:lockstep` (`scripts/check-lockstep.mjs`; the pre-commit hook, the CI
  lint job and the publish run it) fails, naming each package and its version, when their versions
  differ, or when a dependency or peer range on a sibling does not cover the shared version
  (`workspace:^` and `workspace:*` do; `^0.1.0` must).
- **Publishing.** Dispatching any one of them publishes the whole set, dependencies first, in one
  run; `scripts/prerelease-versions.mjs` fails a run that would publish only some of them, unless the rest is already on npm at that version (a package whose version is on npm is skipped in every channel). Alpha, rc
  and stable behave as for any package.

### The core

`@gild-ui/core` holds what every platform shares and that needs **no framework**: the theme
(the token scales, `lightTheme`, `darkTheme`, `baseTheme`, the `Theme` types, `createTheme`,
`themeDefault`, `spacing`) at
`/theme`, the breakpoint and container-query helpers at `/breakpoints`, the pure utilities at
`/utils`, and the catalog at `/catalog`. The platform packages depend on it as a real dependency -
`workspace:^`, never bundled - and import it by its subpaths (`@gild-ui/core/catalog`), one
per area.

- **The rule: no framework import; a test enforces it.** The core has one dependency, `@umber-style/core`
  (exact: `0.11.2`), the styling engine's own core, which knows no framework: the base theme
  marks its raw parts with `asIs()` and `defineTheme`, so the theme carries `$modes` as plain data. It
  has no `peerDependencies`, its `tsconfig` has no DOM library, and a test reads the manifest and the
  built files and fails on any other dependency, any framework or binding of the engine, and any import
  that is not one of its own chunks or `@umber-style/core`.
- **The core describes; a platform names.** Data is platform-neutral: a catalog entry holds the
  `subpath` a component is served from, not the package. The React package's `/catalog` adds `module`
  (`@gild-ui/react/<subpath>`) to each entry and keeps every other field as the core wrote it.
- **A platform composes its theme shape on top of the core's.** The core's `ThemeShape` and every
  scale are open interfaces with no framework type in them; `Theme` is the app's registered theme,
  or the shape when none is registered. The React package declares
  `interface ThemeShape extends CoreThemeShape { components?: ... }` for what names its framework -
  the typing of `theme.components` (owner states, slots, `styleOverrides`) - and its `Theme` by the
  same rule; it does not re-export the core. An app imports the theme from `@gild-ui/core/theme`
  and registers its themes there.
- **`@gild-ui/core/internal` is for our own packages.** It holds what they share and an app never
  names - `ThemeShape`, which a platform builds its shape on and a library adds a key to
  (`declare module '@gild-ui/core/internal' { interface ThemeShape { ... } }`, as
  `@gild-ui/react-markdown` adds `mermaid`). It is in `exports` and the contract like any entry, and in no docs page,
  README, starter or MCP content. A module augmentation does not load the module it names, so a
  package that augments the entry also reaches it through an import (the platform package's
  declarations import it).
- **A key that more than one package adds is the core's.** `theme.syntax`, which the three markdown
  packages share, is declared once, in `@gild-ui/core/syntax` (`ThemeSyntax`, and `syntax?` on
  `ThemeShape`): each markdown package imports that entry from the file every entry of it loads, so the
  key is typed as soon as one is imported, and two of them in one app read one declaration. No other
  entry of the core imports it, so an app with no markdown package has no `syntax` key. The contract
  guards it (`guards/one-theme-syntax`, `types/markdown-together`).
- **Publish the core before the packages that use it.** `scripts/prerelease-versions.mjs` orders a
  run dependencies-first.

### The shared package

`@gild-ui/shared` (`packages/shared`) is the code of the platform packages that has nothing to do with a
framework, written once ([#198](https://github.com/soroush-tech/gild-ui/issues/198)). It is published
with the family, at its version, since 0.4.0 (up to 0.3 it was private and compiled into each package
that used it): each package that uses it depends on it and imports it by name, so an app with two
packages of the family holds one copy. An app never imports it - every name it uses is exported by a
platform package - and its subpaths change with the family without a migration.

- **Framework-neutral code only.** No `react`, `react-dom`, `react-native`, `vue`, and no binding of the
  engine (`@umber-style/react`, `@umber-style/vue`, `@umber-style/react-native`): its dependencies are
  `@gild-ui/core`, `@umber-style/core` and `@soroush.tech/styled-system`. What names a framework (an
  element's attributes, `ReactNode`, a slot, a listener, the type of `style`) stays in the package of that
  framework, and it imports no file of another package. The guards of `packages/contract` fail the run on
  any of them (`shared-is-neutral`), on a built package whose code imports it without listing it in
  `dependencies`, or whose declarations name it (`internals-dependency`), and on a package that imports
  the sources of `@gild-ui/react` but the listed modules React Native compiles (`react-sources`).
- **`theme.components` is each platform's.** `theme/themes.ts` types `theme.components` (and so
  `ThemeShape`, `Theme`, `StyleTheme`, `ComponentConfig`) by `ThemeComponents` of the subpath import
  `#theme-components`, which each package that compiles these sources maps to the map of its own
  components, in the `paths` of its `tsconfig.json` and the `alias` of its `tsdown.config.ts`:
  `@gild-ui/react-core`, `@gild-ui/react`, `@gild-ui/react-native` and `@gild-ui/react-hybrid` to the generated `react-core/src/theme/components.ts`,
  `@gild-ui/vue` to its `src/themeComponents.ts`. So the built declarations of each carry its own map, and
  a theme's looks are checked against the components of the package. This package's own map (`imports` of
  its `package.json`, `src/theme/components.ts`) has no component: it types a program that compiles these
  sources with no map of its own.
- **What it holds**, one module per subpath (`exports: { "./*": "./src/*.ts" }`; published, `./*` points at
  `dist`, built by tsdown with one entry per module but `build/`, `stories/` and `testing/`, which no built
  package imports), imported as `@gild-ui/shared/<folder>/<name>`:
  - `theme/`: `themes` (`Theme`, `StyleTheme` on `ThemeRefs` of `@umber-style/core`, `ComponentConfig`,
    `darkTheme`, ...), `exact`, `derivedTheme`;
  - `engine/`: `prefix` (`PREFIX`, `assertPrefix`), `configureOptions`;
  - `dom/`: `splitAttributes`, `ModalManager` and its `ownerDocument`, `ownerWindow` and
    `getScrollbarSize`;
  - `props/<Name>`: a component's own props (`<Name>OwnProps`), its variant and size unions, its owner
    state, slot names and theme config, with their doc comments;
  - `styles/<Name>`: a component's style functions, its style props and its `shouldForwardProp` list,
    made by `styles/shouldForwardProp` (`createShouldForwardProp`): it blocks the component's own props and
    the style props, and takes the platform's test of an attribute name as its second argument, which each
    platform's `styled` passes (React's names, Vue's), so no shared filter picks one platform's list;
  - `markdown/`: `parseMarkdown` (the markdown string to the tree), `elements` (what each element takes and
    how a node is read), `codeBlockData` (`syntaxDark`, `syntaxLight`, and `ThemeSyntax` re-exported from `@gild-ui/core/syntax`) and `codeBlockSyntax`
    (the CSS of the highlight tokens), for the three markdown packages; the parser libraries are its
    dependencies, which the markdown packages of the platforms get through it;
  - `stories/`: the data the Storybooks of React and Vue share - `storiesArgs`, `storiesOptions`,
    `storiesTransition` and a component's controls and argTypes (`stories/<Name>`), plain data that each
    platform's story spreads and adds its own wording to; never shipped, since only stories import it;
  - `build/`: `tsdown` (`platformBuild`), the build options the Vue and markdown packages share;
  - `elements/<Name>`: the options of a component's styled elements (`name`, `slot`, `label`,
    `shouldForwardProp`, the system props) that React and Vue pass their `styled` alike;
  - `logic/<Name>`: what a component works out from its props the same on two platforms (`resolveTabs`,
    `resolveAvatar`, `tablePaginationButtons`, ...), and `shallowMemo`, a value kept while its parts are;
  - `testing/`: fixtures the platforms' tests share (`slide`, `scrollArea`), imported by tests only;
  - `hybrid/`: what a package written once for the web and a phone needs of its own, for every framework:
    `theme` (`HybridTheme`, the theme a hybrid style function gets, its lengths typed as numbers, and
    `lengthInPoints`), `hosts` (what a tag of the web is on a phone), `textInput` (a text field's props as a
    phone names them) and `dataSet` (`toDataSet`: the `data-*` attributes as a phone's `dataSet`);
  - `theme/platformComponents`: `PlatformThemeComponents`, generated by `pnpm gen:theme-components` - the
    keys of `theme.components` whose config is the same on every platform, which each package's map extends.
- **How a package uses it.** It lists `"@gild-ui/shared": "workspace:^"` in `dependencies` (the family's
  range, as for the core), maps `@gild-ui/shared/*` to `../shared/src/*` in its `tsconfig.json` `paths`
  (so the declarations of the shared files are emitted with its own), and compiles its **types** into its
  declarations: `deps: { dts: { alwaysBundle: [/^@gild-ui\/shared/] } }` in its `tsdown.config.ts` (the
  Vue and markdown packages spread `platformBuild` of `@gild-ui/shared/build/tsdown`, which holds it with
  their entries, formats and declarations). Its code imports `@gild-ui/shared/...` by name; its
  declarations name no `@gild-ui/shared`, because `theme.components` must be typed by the package's own
  map: the published declarations of `@gild-ui/shared` resolve `#theme-components` to its own map, which
  has no component, and a subpath import has no condition a platform could pick. `@gild-ui/react`
  depends on the engine's core through its React binding only, so its build keeps `@umber-style/core`
  external and rewrites the built declarations to import it from `@umber-style/react` (`check:dts`
  holds it).
- **A component's types are the shared props and the platform's part.** `@gild-ui/react`'s
  `<Name>.types.ts` is `<Name>OwnProps`, React's attributes of the element (`Omit<...>`), `children` and the
  `ReactNode` props; `@gild-ui/vue`'s own `<Name>.types.ts` is `<Name>OwnProps`, Vue's attributes
  (`import type { ButtonHTMLAttributes } from 'vue'`) and its slots. Both re-export the shared names, so
  the public names do not change; `pnpm gen:theme-components` reads the owner state and slots of a
  component from the `props/<Name>` module its `.types.ts` imports.
- **Tested here at 100%**, like any package; the components that use the styles are tested in their
  packages.

### The shared React package

`@gild-ui/react-core` (`packages/react-core`) is the React code that `@gild-ui/react`,
`@gild-ui/react-native` and `@gild-ui/react-hybrid` share, published with the family at its version since
0.4.0. Up to 0.3 the other two compiled it from `packages/react/src` by relative path. Each depends on it
(`workspace:^`) and imports it by name; an app never imports it, and its subpaths change with the family
without a migration.

- **What it holds.** The props of every component (`<Name>/<Name>.types.ts`, with `Fade`, `Grow`, `Slide`
  and `Zoom`'s), the generated map `theme/components.ts` (`#theme-components`), the overrides
  (`style/overrides.ts`, the default `#overrides`), the theme-aware `styled` (`style/styled.ts`), the one
  door to the engine (`styleEngine.ts`, with the registration `theme/bridge.ts`, the default `#bridge`),
  `useDefaultProps`, the props of `ThemeProvider` and the options of `configure` (types), the contexts of
  the component families and the logic hooks (`usePagination`, the table's hooks and `TableControl`,
  `useNumberInput`, `useHoldRepeat`, `useSelectPopover`, `getOptionsFromChildren`, `useAutoHide`,
  `useTransition`, `TabContext`), and the components React Native renders from the web's source
  (`Typography`, `View`, `Flex`, `FormControl`, `FormHelperText`, `NavTree`). The rest of a component -
  its implementation, its README, docs page and stories - stays in `@gild-ui/react`, whose entries
  re-export what they take from here, so an app's imports do not change.
- **Two builds, one set of declarations**, as `@gild-ui/react-hybrid`: `dist/web` over the web's binding,
  and `dist/native`, where `@umber-style/react` and `@umber-style/styled` are the modules of `src/platform`
  over the binding for phones, picked by the `react-native` condition. The pattern `./native/*` of
  `publishConfig.exports` names the second by path, with no condition (`@gild-ui/react-core/native/style/styled`,
  the declarations of the web's entry): a bundle of the web sets no `react-native` condition, so the
  builds of `@gild-ui/react-native` import react-core so (its `tsdown.config.ts` writes the path after
  the build), and run in Expo's web bundle with no resolver of the app. The guard `phone-builds` holds
  that the built code of a phone's package reaches no entry of the family by that condition; the
  contract reads no entry point of `./native/*`, whose declarations are those of the entries. The bindings and `react-native`
  are optional peers: the platform package that uses a build brings its own. Every test runs on the web
  binding but those of `src/platform`, which run with `--mode native` on the stand-in of `react-native`;
  each run at 100%.
- **Typed per platform.** Its declarations are compiled into those of each package that uses it
  (`deps.dts.alwaysBundle`), as `@gild-ui/shared`'s are, under that package's `#overrides` and
  `#theme-components`, so `style` is the web's entry in `@gild-ui/react` and the phone's in
  `@gild-ui/react-native`. The guard `internals-dependency` holds it; `react-sources` holds that no
  package imports `packages/react/src` but `@gild-ui/react`, that react-core names no `@gild-ui/react`, and
  that the hybrid takes of it at run time only the hooks of `HYBRID_REACT_IMPORTS`.

### The React package

`@gild-ui/react` holds the components and the styling system they are written in: root and
one subpath each for `ThemeProvider`, `LayoutProvider`, `useTheme`, `useDefaultProps`,
`useMediaQuery`, `withTheme`, `styled`, `css`, `keyframes`, `Global`, `useStyle`,
`withStyle`, `Direction`; `/engine` for server-rendering setup and the right-to-left plugin; `/cookie` for
`themeCookie`, the plugin of the theme cookies; `/server`, closed to a browser build, for `styleServer` and
`withThemeCookies` (as `@gild-ui/vue/cookie` and `@gild-ui/vue/server`; the guard `server-only` of
`packages/contract` holds that no other file loads a server module); `/motion` for
the builders and hooks of the engine's motion package with `keyframes` (as `@gild-ui/vue/motion`,
`@gild-ui/react-native/motion` and `@gild-ui/react-hybrid/motion` are, so an app never imports `@umber-style/motion`); `/catalog` and `/testing`; and one subpath
for every component. The public paths and the exact names of each are the contract in
`packages/contract` (`exports/react.json`), checked by its tests.

- **One copy.** The theme provider, the engine configuration and the style cache are defined once in
  the build and shared by every entry point; the package depends on the core, the hooks and the
  style-prop package by name and never bundles them. `src/externalOwnership.test.ts` reads the build
  and fails on a second copy, and on a core name read off a namespace object. A bundler builds a
  namespace object for a barrel that `export *`s a package, and the object lacks the starred names
  (`theme_exports.themeDefault` threw at run time once): source imports a core name from
  `@gild-ui/core/...`, never through a barrel of the package.
- **The engine is re-exported by one module** (`src/styleEngine.ts`), and every file takes the
  engine's names from it. It configures nothing, and the package has no side effect
  (`"sideEffects": false`): the app calls `configure` of `@gild-ui/react/engine` once for the whole
  program, in the `setup()` of its setup module, which each entry of the app calls before the first
  render (`src/engine/configure.ts`; a definition binds nothing, so the order of the modules does not
  matter). A test file that needs an engine of its own calls `resetForTests()` from
  `@umber-style/react/testing` first, then `configure`; the others run after `vitest.setup.ts`
  configured one. `src/entries/entries.test.ts` holds each
  entry to it: importing one configures nothing.
- **Right to left is the engine's plugin, off by default.** Each of `@gild-ui/react`, `@gild-ui/vue` and
  `@gild-ui/react-native` depends on `@umber-style/rtl` (exact, the version of the engine) to re-export `rtl`,
  `dir` and `keep` from its `/engine`, and `configure` passes `plugins` through, typed with the binding's plugin
  type (`CachePlugin`; `NativePlugin` on a phone). `Direction` is the engine's own, re-exported as an entry
  of its own that is server-capable (no `'use client'` of ours). A component writes what has a side the
  plugin cannot know with the engine's `dir()` (a value for each direction, under `:dir()` with the plugin
  and without it) and pins a declaration that must keep its side with its `keep()`; none writes a rule
  under `[dir]` of its own, which the plugin would flip a second time. `check:dts` allows `@umber-style/rtl` in a built
  declaration, as it does the binding: both are dependencies.
- **A component's theme types are plain types next to it.** `<Name>/<Name>.types.ts` holds
  `<Name>OwnerState` (the resolved props its styled elements receive), `<Name>Slot` (the slot names
  it uses with `styled(..., { name, slot })`) and `<Name>ThemeConfig`
  (`ComponentConfig<<Name>OwnerState, <Name>Slot>`), and the folder's `index.ts` exports them.
  `src/theme/components.ts` is **generated** from those files (`pnpm gen:theme-components`; the
  pre-commit hook and CI run it with `--check`) and holds the plain `ThemeComponents` interface. No
  component declares into another module, and a test fails when a `styled(..., { name })` has no key
  or uses a slot its `Slot` type lacks. An app checks its looks with `satisfies ThemeComponents`.
- **A package that adds components** - `react-markdown` - extends `ThemeComponents` with one
  `declare module '@gild-ui/react'` block, and the core's `Theme` with its own keys, in a types
  file every entry of the package imports, so an app that imports any entry has them typed.
- **Server and client components.** The package is used from server components, so each entry is
  one or the other, and the build keeps it where an app's bundler reads it. A component is
  **server-capable** when it renders with props, `styled`, `useTheme` and `useDefaultProps` alone: no
  state, effect, ref logic, event handler of its own, browser API, or React context of ours (a family
  context - Table, ButtonGroup, Tabs, Menu - makes its members client). Every other entry is
  **client**. A client entry's modules start with `'use client'` (the first line of the file,
  never in an `index.ts`, which has `export *`): every module of its folder, and the shared
  hooks only clients use. The engine's server build (the `react-server` condition, resolved by the
  app) lacks `CacheProvider`, `ThemeContext`, `ThemeScope`, `useThemeClass` and `useMediaQuery`, so
  those are imported only by client modules (`theme/CacheProvider.ts` and `useMediaQuery`), and `@umber-style/*` stays
  external in the build. The bundler drops a directive that is not on an entry, so `tsdown.config.ts`
  puts it back on each chunk made of such a module and on the entry file of a client folder.
  `src/clientBoundary.test.ts` reads `dist` (ESM and CJS): each client entry starts with the
  directive, each server-capable entry (the list is in the test) does not, no file that uses a
  client-only API lacks it, and a server-capable entry reaches no client chunk but the entry of a
  client component. A new component is classified by that list, and its README says
  "Server component" or "Client component" on its second paragraph. `apps/next-fixture` renders
  both kinds in a Next.js App Router page and is end-to-end tested with and without JavaScript.
  The default theme the app gives `configure` gives server components the app's theme.
- **No command line.** The package has no `bin` and does not depend on `@gild-ui/cli`: an app
  runs `npx @gild-ui/cli init`, and never installs the command line.

### The React Native package

`@gild-ui/react-native` has the names, props, slots, owner states and themes of `@gild-ui/react`, drawn
with the platform views. It is a package of its own because it depends on React Native and the binding
for phones, which an app of the web must not install. Its conventions, and how it shares source with the
React package, are in [`react-native/react-native.md`](./react-native/react-native.md); in short:

- **Types are always shared, implementations only when they can be.** A component's `*.types.ts`
  (props, slots, owner state, theme config) is one declaration in `@gild-ui/react-core`, used by both
  packages. A component with nothing platform-specific has one implementation, over base elements that
  differ by platform (`div`, `span`, `button` on the web; `View`, `Text`, `Pressable` on a phone); one that is
  deeply different has its own `<Name>.native.tsx` over the same props.
- **The native package depends on the shared React code; it does not depend on, or re-export, the React
  package.** It imports `@gild-ui/react-core` by name, whose build for phones (`dist/native`, the
  `react-native` condition, and by path `@gild-ui/react-core/native/<entry>`, which this package's
  build imports so that a bundle of the web, Expo's, runs it too) answers the two engine names a shared
  file imports that mean something else on a phone (`@umber-style/styled`, `@umber-style/react`) with
  its `src/platform`; its own declarations
  compile the shared types in with its `#overrides` (`src/platform/overrides.ts`). `@gild-ui/react` is
  unchanged for an app of the web.
- **The same API is tested.** `type-tests/sameApi.ts` checks that the props of each shipped component equal the
  React package's, and `packages/contract/exports/react-native.json` lists the names of each entry.

### The React hybrid package

`@gild-ui/react-hybrid` has the names, props, slots, owner states and themes of `@gild-ui/react`, written once
for the web and React Native on UmberStyle's hybrid binding, `@umber-style/react-hybrid`. It is a package of
its own because one source runs on both platforms: `@gild-ui/react` and `@gild-ui/react-native` are
unchanged beside it. Its conventions are in [`react-hybrid/react-hybrid.md`](./react-hybrid/react-hybrid.md);
in short:

- **Platform files only where a platform must differ.** The base elements and the seams (`src/base`) and
  the engine bridge (`src/engine`) are pairs, `X.tsx` and `X.native.tsx`, with one declared type; every
  component is one file over them, with no branch on the platform.
- **Two builds, one set of declarations.** `dist/web` and `dist/native`, picked by the `react-native`
  condition of `publishConfig.exports`, which comes first in each entry.
- **The style types are the engine's shared ones**: a style one platform alone draws is a type error
  outside its `web` or `native` part, checked with the engine's strict option.
- **Every test runs twice**, on the web binding and on the stand-in of `react-native`, each run at 100%.
- **The same API is tested.** `type-tests/sameApi.ts` against `@gild-ui/react`, and
  `packages/contract/exports/react-hybrid.json`; the guards `hybrid-sources` and `hybrid-builds` keep each
  platform to its files.

### The Vue package

`@gild-ui/vue` has the names, props, slots, owner states and themes of `@gild-ui/react`, as Vue components over
UmberStyle's Vue binding. It is a package of its own because it depends on Vue, which an app of another
framework must not install. Its conventions, and how it shares source with the React package, are in
[`vue/vue.md`](./vue/vue.md); in short:

- **The props are declared once, in `@gild-ui/shared`.** A component's own props are `props/<Name>` of the
  shared package; the Vue package's `<Name>.types.ts` adds Vue's attributes of the element, `style`,
  `slotProps` and the slots, as React's adds React's (`children`, nodes, handlers, `className`).
- **The Vue package depends on the shared package, and not on, or re-exports, the React package.** Its
  declarations compile the shared types in, `#theme-components` resolved to its own `src/themeComponents.ts`.
- **No React.** The Vue package has no React in its dependencies, sources, tests or built files, so an app
  installs none; the guard `vue-without-react` of `packages/contract` holds it.
- **The same API is tested, in `packages/contract`**, which depends on both: `type-tests/same-api` checks
  that the props of each shipped component equal the React package's but for a written list of exceptions,
  `src/parity.test.ts` that the markup and classes are the same, and `exports/vue.json` lists the names of
  each entry.

### The markdown packages of the platforms

`@gild-ui/react-native-markdown` and `@gild-ui/vue-markdown` are the viewers (`Preview`, `CodeBlock`) of
`@gild-ui/react-markdown` with the same names, props, theme slots and theme configuration, for the
platform packages. They are packages of their own because they bring the markdown parser, which an app
that does not show markdown must not install, and each is a peer of its platform package. Their
conventions are in [`react-native-markdown/react-native-markdown.md`](./react-native-markdown/react-native-markdown.md)
and [`vue-markdown/vue-markdown.md`](./vue-markdown/vue-markdown.md); in short:

- **The parsing is shared, the rendering is not.** The markdown string to the tree is one module of
  `@gild-ui/shared` (`markdown/`), which both import and the web package does not; each platform
  walks the tree with its own primitives. No markdown package imports the files of another; the guard
  `react-sources` holds it. The editor, live editing and diagrams are not in them yet.
- **The same API is tested.** The props of each viewer are checked against the web package's but for a
  written list (React Native markdown's `type-tests/sameApi.ts`; for Vue markdown, which names no React,
  `type-tests/same-api-markdown` of `packages/contract`), `type-tests/augmentation.ts` the theme slots through
  the built declarations, and `packages/contract/exports/<name>.json` lists the names of each entry.
  `packages/contract` also has `src/markdownParity.test.ts`, which compares the markup of `Preview` of Vue
  markdown with the web package's.

### Subpath names

- A component of the React package sits directly under it and keeps its own name, capitalised:
  `/Button`, `/TextInput`. A name of the styling system keeps its own name too: `/ThemeProvider`,
  `/useTheme`, `/styled`.
- A different package is a different package name: `@gild-ui/react-markdown/Editor`.
- **The docs route of a thing is its import path under the platform**: `@gild-ui/react/Button`
  is documented at `/react/Button/`, `@gild-ui/hooks/useDebounce` at
  `/react/hooks/useDebounce/` and `@gild-ui/react-markdown/Editor` at
  `/react/markdown/Editor/`. A test fails naming a subpath that has no page - see the Routes section
  of `apps/docs/docs-app.md`. The URLs never change once indexed.

### Where a hook lives

Ask what the hook is about:

| The hook...            | It lives in             | An app imports it from       |
| ---------------------- | ----------------------- | ---------------------------- |
| belongs to a component | that component's folder | the component's entry point  |
| reads the theme        | `@gild-ui/react`        | `@gild-ui/react/useTheme`    |
| is tied to nothing     | `@gild-ui/hooks`        | `@gild-ui/hooks/useDebounce` |

- The test for the hooks package: **would someone want it without the component?** A hook that sits in
  one component's folder and is imported by others belongs there.
- A hook exported from a component is public API: its signature is reviewed before it is exported,
  and it has its own tests and docs, not only its component's.
- A hook in the hooks package says whether it needs a browser; one that does not is shared with the
  React Native package, not written again.

### Packaging rules

- **Frameworks are peers**: the React package and `react-markdown` list `react` and `react-dom`, and
  any dependency with native code is an optional peer, so installing a package does not make a
  native build link a module it does not need.
- **The theme exists once in an app.** The packages depend on each other by a version range and never
  bundle each other; two copies are two contexts, and components that do not see the app's theme.
- **An app imports from the packages by their real names.** The docs, the starters, `init`, the
  READMEs and the MCP content all write `@gild-ui/react/...`, and `@gild-ui/core/theme`
  for the theme.
- **`core`, `shared`, `hooks`, `react-core`, `react`, `react-markdown`, `react-native`, `react-native-markdown`, `react-hybrid`, `vue`, `vue-markdown`, `next`, `nuxt`, `vite-react` and `vite-vue` share one version**, published together in
  dependency order.
- **Next.js is its own package.** `@gild-ui/next` holds the style registry of the App Router, so
  `next` is a peer of it alone, and an app that does not use Next.js installs nothing of it; up to
  0.3 it was the entry `@gild-ui/react/next`. `@gild-ui/react` is its peer too, so the package
  manager warns when the two drift apart: a second copy of the engine would leave the registry with
  nothing to write.
- **Nuxt is its own package.** `@gild-ui/nuxt` is the Nuxt module of `@gild-ui/vue`, so `nuxt` is a peer
  of it alone. It is UmberStyle's module, `@umber-style/nuxt`, which Nuxt installs after it as a dependency
  of it (`moduleDependencies`), set up from the options under the key `gild`, with `@gild-ui/*` always in
  the `packages` of `compile`; `themeCookie` is the engine's, re-exported at `/cookie`. `@gild-ui/vue` is its
  peer, as `@gild-ui/react` is `@gild-ui/next`'s, and the engine's packages its module reaches
  (`@umber-style/vue`, `@umber-style/vite-vue`) are its dependencies at the version `@gild-ui/vue` pins, so
  the package manager installs one copy of each.
- **The build-time compiler is a package per framework.** `@gild-ui/vite-react` and `@gild-ui/vite-vue`
  hold `gild()`, the plugins of `vite.config.ts`, and at `/runtime` the engine's `compiled` and
  `leaveOut`, re-exported as they are (a library never wraps `compiled()`: the build finds the setup
  module by its call). `vite` is an optional peer of them, so an app that does not build with Vite
  installs none of it. The platform package is their peer, as `@gild-ui/react` is `@gild-ui/next`'s:
  `compiled()` must be told of the cache of the engine that package configures. The compiler of
  Next.js is `@gild-ui/next`'s: `withGild` at `/config`, `compiled` at `/runtime`; `vite` is an
  optional peer there too, which only `withGild` loads, so a Next.js app that does not use it installs
  no Vite.
- **New packages start at `0.1.0`**, with release notes written for that version: what the package is
  and how to use it, not a list of changes against a package it replaces. A package that joins the
  lockstep set starts at the family's version (`@gild-ui/next` at 0.4.0).

---

## Exports

- **Default-export the primary entity** (the plugin factory / main function); export supporting **types as named** exports. This matches the Vite-plugin ecosystem (`import react from '@vitejs/plugin-react'`).

  ```ts
  // src/index.ts
  export interface WatchOptions {
    /* ... */
  }
  export default function watch(opts: WatchOptions): Plugin {
    /* ... */
  }
  ```

  ```ts
  // consumer
  import watch from '@gild-ui/vite-plugin-watch'
  ```

- Internal (monorepo) consumption is **TypeScript source**: `exports: { ".": "./src/index.ts" }`, consumed under `moduleResolution: bundler` via `workspace:*`. **No `paths` alias, no build step** for internal use.

---

## Publishing

Internal-only packages stay `"private": true` and consume source directly. To make a package publishable:

- Drop `private`; add `version`, `description`, `keywords`, `license`, `author`, `repository.directory`, `homepage`, `files: ["dist", "release-notes"]` - the notes ship, so an app reads what changed in `node_modules/<name>/release-notes/` - and a "Release notes" section in the README that links the folder (and the docs site's releases page, when the package has one).
- `repository.url` is this repo - `git+https://github.com/soroush-tech/gild-ui.git` - and `bugs.url` its issues. npm verifies a publish's provenance against `repository.url` and refuses one that names another repo (`E422 ... expected to match "https://github.com/soroush-tech/gild-ui" from provenance`), which is how markdown, still pointing at soroush-tech/core, failed to publish.
- Build with **tsdown** (`format: ['esm', 'cjs']`, `dts: true`) → `dist/`. tsdown is preferred over tsup here: it emits declarations via Oxc/Rolldown and does **not** inject the deprecated `baseUrl` that breaks `.d.ts` under TypeScript 6.
- Keep `exports → ./src/index.ts` for the monorepo, and use **`publishConfig`** to swap `exports`/`main`/`module`/`types` to `dist/` **only on publish** - so the app keeps consuming source while npm gets compiled output:

  ```jsonc
  "exports": { ".": "./src/index.ts" },
  "publishConfig": {
    "access": "public",
    "exports": { ".": { "import": { "types": "./dist/index.d.mts", "default": "./dist/index.mjs" },
                        "require": { "types": "./dist/index.d.cts", "default": "./dist/index.cjs" } } },
    "main": "./dist/index.cjs", "module": "./dist/index.mjs", "types": "./dist/index.d.mts"
  }
  ```

- Declare the host framework as a **`peerDependency`** (e.g. `vite`); never bundle the peer.
- A peer on a **sibling package** (react-markdown on react) is an explicit range covering every
  version line it supports - `"^0.1.0"` (below 1.0.0 a caret covers one minor, so list each
  minor: `"^0.1.0 || ^0.2.0"`) - widened deliberately when a new line lands,
  never `workspace:^`. pnpm freezes `workspace:^` to `^<the sibling's version at publish time>`,
  so the published peer would exclude the next line until the package is republished. The
  `devDependency` stays `workspace:*`, so the monorepo still builds against the local sibling.
- `prepublishOnly: pnpm build`; verify the tarball with `pnpm pack` before publishing.

### Releasing to npm - always via pnpm, never `npm publish`

The `publishConfig` → `dist` swap above is a **pnpm feature**. `pnpm pack` / `pnpm publish` rewrite the top-level `exports`/`main`/`module`/`types` to the `dist` targets before packing. **`npm publish` does not** - it ships the raw `exports: "./src/index.ts"`, but the tarball only contains `dist` (`files: ["dist"]`), so **every consumer's `import` fails with `MODULE_NOT_FOUND`** (`.../src/index.ts` not found). A package published this way looks fine in `npm view` metadata but is dead on install.

So release **only** one of these two ways:

1. **CI (preferred)** - dispatch the [`cd-packages.yml`](../.github/workflows/cd-packages.yml) workflow (manual `workflow_dispatch`, npm Trusted Publishing via OIDC) with a `channel`: `alpha` from a CI-passed branch, `rc` and `stable` from `main` (see the `prerelease` skill). It runs `pnpm publish`, so the swap is always applied and there is no long-lived token. Add the package to the workflow's `package` choice list first (`pnpm gen:publish-options`). A new name must exist on npm before the workflow can publish it: `pnpm placeholder '@gild-ui/<name>'` prepares its `0.0.0` for the owner to publish, then its trusted publisher is set up (the `prerelease` skill).
2. **Local, only if you must** - from the repo root:

   ```sh
   # bump the version in packages/<name>/package.json first (a version can't be republished)
   pnpm --filter '@gild-ui/<name>' publish --no-git-checks --otp=<code>
   ```

   `--no-git-checks` is needed off a clean/main branch; quote the `@scope/name` in PowerShell (a bare `@` is the splat operator). **Do not** `cd packages/<name> && npm publish` - that is the exact thing that ships the broken `./src` exports.

**Verify the published artifact, not just the metadata.** Download the real tarball and confirm `exports` resolves to `dist`:

```sh
npm pack '@gild-ui/<name>@<version>'        # downloads from the registry
tar -xzf gild-ui-<name>-<version>.tgz -O package/package.json | grep -A3 '"exports"'
# exports must point at ./dist/*, and the tarball must NOT rely on any ./src file
```

If a broken version already went out, you can't overwrite it - **bump, republish with pnpm, then deprecate** the bad ones:

```sh
npm deprecate '@gild-ui/<name>@<badrange>' 'Broken exports; use >=<fixed>.' --otp=<code>
```

---

## Testing - 100% coverage, no exceptions

**Every package must have 100% test coverage.** No package ships internally or publishes below 100% - this extends the repo-wide rule (CLAUDE.md §6) to the package layer.

- Co-locate `index.test.ts` next to `src/index.ts`; vitest with v8 coverage.
- Every package ships a `vitest.config.ts` with `coverage.reporter: ['text', 'lcov']` (v8 provider, `thresholds: { 100: true }`). The `lcov` reporter is **required** - CI reads each package's `coverage/lcov.info` to rewrite `SF:` paths and upload to Codecov, so a package without it (or relying on vitest's default reporters) breaks the coverage step.
- Each package exposes `test` and `test:coverage` scripts; the root aggregates with `pnpm -r test:coverage`.
- **Register the package with Codecov** so its coverage surfaces and doesn't regress to "No report uploaded". Run `pnpm gen:publish-options` to sync [`.codecov.yml`](../.codecov.yml): it regenerates every package's entry under **both** `flag_management.individual_flags` (which inherits `carryforward: true`, so the badge keeps its last report on commits that don't re-upload the flag) **and** `component_management.individual_components` (`packages/<name>/` for the flag, the `/**` glob for the component). The pre-commit `--check` fails if these drift. Then add a row to the **Coverage** table in the root [`README.md`](../README.md), reusing the existing badge URL shape (`?flag=<name>&label=<name>`). Flag name == component id == directory name.
- Plugin code that depends on the Vite/Rollup runtime is exercised by invoking the exported factory and asserting the returned plugin object's hooks; environment-dependent calls jsdom/node can't run are isolated behind injectable inputs (e.g. the msw server is passed in) so they stay unit-testable.

---

## Licensing

- A **publishable** (non-`private`) package **must** declare a `license` field and ship a `LICENSE` file.
- **Private** internal packages may omit a license while unpublished, but must adopt one before `private` is removed.

---

## Linting & types

- Each package gets a minimal `.oxlintrc.json` extending one of the three configs in `packages/eslint-config/` - `.oxlintrc.json` (base), `.oxlintrc.react.json`, or `.oxlintrc.storybook.json` - plus its own `env` (node, browser, serviceworker). Tooling packages stay React-free and extend the base; React-shipping packages (`react`, `react-markdown`) extend the storybook layer. The React and Storybook plugins are declared once in `eslint-config`, not per package.
- **Imports.** One that climbs more than one folder goes through an alias, never `../../` (the lint rule
  `packages/eslint-config/.oxlintrc.imports.json` fails it): `#src/...` for the package's own sources and
  `#root/...` for its other files, entries of `imports` in `package.json`; another package by its name;
  `#contract/...` a `paths` entry of `tsconfig.json`, which `pnpm gen:import-aliases` copies into
  `imports` for Vite. A `package.json` stays relative. No package imports `packages/react/src` but
  `@gild-ui/react`: the React packages take the code they share from `@gild-ui/react-core`, by name. The `imports` skill has the
  table, the exact `imports` form, the generator and the checklist for a new package.
- `tsconfig.json` uses bundler resolution and `noEmit`. It is **not** referenced by the root solution `tsconfig.json`: packages are typechecked in isolation via `pnpm -r typecheck` and never pulled into the app's TS graph (so a backend/tooling package's types can't leak into the React/DOM build).
