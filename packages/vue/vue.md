# Vue package conventions

`@gild-ui/vue` is Gild UI for Vue, a platform package of the family ([`../packages.md`](../packages.md)):
**the same component names, props, slots, owner states and themes as [`@gild-ui/react`](../react)**, as Vue
components over UmberStyle's Vue binding. It follows [`../packages.md`](../packages.md) (layout,
`publishConfig` dist-swap, 100% coverage, the lockstep version) and, for what a component is,
[`../react/design-system.md`](../react/design-system.md).

## One declaration of the props

A component's own props are declared once, in `packages/shared/src/props/<Name>.ts` of `@gild-ui/shared`
([`../packages.md`](../packages.md), "The shared package"), and each platform adds its own part.

- **No React here.** `@gild-ui/vue` has no React in its `dependencies` or `devDependencies`, and its sources,
  tests and built files name none (`react`, `react-dom`, `@types/react`, `@gild-ui/react*`,
  `@umber-style/react`); an app that installs it installs none of them. It depends on `@gild-ui/core`,
  `@soroush.tech/styled-system` and the engine's packages by name, and compiles `@gild-ui/shared` in (its
  props, styles, theme types and DOM helpers). The guard `vue-without-react` of `packages/contract` fails the
  run when anything names React.
- **`src/<Name>/<Name>.types.ts` is this package's part**: `<Name>OwnProps` of the shared props, Vue's own
  attributes of the element (`import type { ButtonHTMLAttributes } from 'vue'`), `style` and `slotProps`
  (`src/overrides.ts`), and a `<Name>Slots` interface for the slots. It re-exports the shared names
  (`<Name>OwnerState`, `<Name>Slot`, `<Name>ThemeConfig`, the unions), so the public names are the web's.
- **`theme.components` is typed by this package's components.** `src/themeComponents.ts` is the
  `ThemeComponents` of `@gild-ui/vue`: one key for each name a styled element of the package gives the theme
  (`Button`, `Backdrop`, ...), each the shared `<Name>ThemeConfig`. The theme types of `@gild-ui/shared`
  read it as the subpath import `#theme-components` (`tsconfig.json` `paths`, `tsdown.config.ts` `alias`), so
  `Theme`, `StyleTheme` and `ComponentConfig` of this package are written over it. **A new component adds
  its key there.** An app's one themes file (`defineThemes(themes, components)`) works with both packages:
  once registered, the themes are the theme of each.

## The Vue forms of what is React's

Decided once; every component follows it.

| In `@gild-ui/react`                                      | In `@gild-ui/vue`                                                                                                                |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `children`                                               | the default slot                                                                                                                 |
| a prop that is a `ReactNode` (`startIcon`, `endIcon`...) | a slot of the same name                                                                                                          |
| `className`                                              | `class`; `slotProps.<slot>.className` and `classes` are unchanged (the shape of `slotProps` is one declaration)                  |
| `onClick`, `onFocus`, ... (React handlers)               | Vue listeners (`@click`), typed from Vue's attributes                                                                            |
| `onChange` of `TextInput`                                | the `change` emit, sent on every edit (the `input` event of the element) as the web's `onChange` fires                           |
| `onClose` of `Modal`                                     | the `close` emit `(event, reason)`                                                                                               |
| a controlled `value`                                     | `v-model` on `TextInput` (`modelValue`, `update:modelValue`); `value` still works. `v-model:isOpen` on `Modal` (`update:isOpen`) |
| `as`, `components`, `inputComponent`                     | a tag name or a Vue component                                                                                                    |
| `inputProps`                                             | the attributes of the native element, in Vue's form                                                                              |
| `ref` to the element                                     | the template ref is the component; `$el` is its element (a `Modal`'s is its portal anchor)                                       |
| `useTheme()` is the theme                                | `useTheme()` is a computed ref of it: read `.value`, in `setup`                                                                  |
| `useDefaultProps(name)` is an object                     | a computed ref of it                                                                                                             |

## Components

- **Functional over a typed setup.** A component is `defineComponent<Props, Emits, string, SlotsType<Slots>>(
  setup, options)`, with `inheritAttrs: false`: the props type is the derived one, and the runtime
  `props` lists only the component's own props (`declare('variant', ...)`), so that Vue turns `full-width` into
  `fullWidth` and a bare `<Button loading>` into `true`. Booleans are `flag` (`undefined` when not given, so a
  default can fill them in).
- **The style props are attributes, not declared props.** `m`, `p`, `bg`, `flexDirection`, ... stay in `attrs`,
  in the order the app wrote them, which is the order their styles are written in (a `mx` before an `m` and an
  `m` before an `mx` are different styles). The cost is that they are written in camelCase. A style prop is never
  read from `props`.
- **Slots, emits and `slotProps`.** The theme's slot names (`ButtonSlot`, ...) are the keys of `slotProps`
  and of `theme.components.<Name>.styleOverrides`, as on the web. A `<Name>Slots` interface names the Vue slots
  (`default`, `startIcon`, ...). `mergeOverrides(slotProps?.icon, { style, class })` gives an element its slot's
  attributes, classes and styles.
- **`styled`** is `styled` of the binding with the theme customization of `@gild-ui/react`
  (`name`, `slot`, `systemProps`): `theme.components[name].styleOverrides[slot]` and the `variants` that match
  the attributes, before the style props. A style function takes the attributes as `Props` of
  `styled(...)(style<Props>)`; the engine hands them over as `unknown`, and a component states what it reads.
- **A root that wraps another** (`Flex` over `View`, `Modal` over `View`) styles the inner component's
  `ViewRoot`, which flattens into one element, so the theme's `View` overrides apply as on the web.
- **The markup is the web's.** `src/parity.test.ts` of `packages/contract` renders each component here and in
  `@gild-ui/react` for the same props and compares the trees: the same elements, attributes and classes (a
  class name is made from its CSS, so equal classes are equal styles). A new component adds its cases there.
- **The props are the web's.** `type-tests/same-api` of `packages/contract` proves, for each component, from
  the built declarations of both packages, that every prop of `@gild-ui/react` with a Vue form of the same
  name has an `Equal` value type, that Vue adds only its listeners, `class` and what is listed, that the
  slots are `default` and the `ReactNode` props, and that the theme types and the options of `configure`
  are the same declarations for the same theme. The exceptions are written once, in that file.

## The theme and the engine

- **`ThemeProvider`** takes `theme` and `defaults` as the web's, and the content as the default slot. The
  outermost provider renders no element and declares its theme on `:root`; a nested one renders a wrapper
  (`as`, `class`, `id`). `Modal` repeats the wrapper around its teleported content (`ThemeScope`).
- **`configure`** (`@gild-ui/vue/engine`) takes `serverTheme`, `cache` and `plugins`, as the web's, once, before
  the first render. A theme the app registers (`Register` of `@gild-ui/core/theme`) types `useTheme`,
  `ThemeProvider` and `configure` through `src/bridge.ts`, which is the one place this package fills the
  engine's registries: the `Theme` of the Vue binding (`@umber-style/vue`), not the core's that every binding
  extends, so a program with the web's package too keeps each fallback theme to its own binding.
- **Right to left is the plugin's.** `plugins: [rtl()]` (`rtl` and `dir` come from `@gild-ui/vue/engine`) has every class hold both directions; `Direction` (`@gild-ui/vue/Direction`) is the engine's own, a wrapper that takes no space, and has no `DirectionProps` type (the engine gives its Vue form none). The components write nothing for it beyond what `@gild-ui/react` does.
- **A style function's theme is `StyleTheme`** (`@gild-ui/vue`), the web's type: tokens are variable references, the parts that are not CSS values keep their types. `styled` forwards the attributes of an element, whose `style` is typed `StyleValue`; a wrapper declares `style` as a prop and passes it on, and takes it out of the attributes it spreads.
- **The theme is CSS variables.** `useTheme().value` is the real theme (the object); a style function gets the
  engine's view of it, whose tokens are variable references. `theme.components` is read from the real theme.
- **No inline styles, no `style` attribute.** `style` takes entries of `StyleSheet.create` (or a list of
  them), which become classes; a style object is a type error.

## Server rendering

`renderToString` of `vue/server-renderer` renders the components with their classes. The CSS is the
cache's: `styleCache.extract().css` for all of it, or `extractPageStyles(styleCache, html)` for the rules
the page's markup uses (both from `@gild-ui/vue/engine`); write it in a `<style>` in the head:

```ts
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { extractPageStyles, styleCache } from '@gild-ui/vue/engine'

const html = await renderToString(createSSRApp(App))
const head = extractPageStyles(styleCache, html).tag
```

A `Modal` that teleports renders nothing on a server (the body is not known); one with
`shouldUsePortal` off renders in place. Call `configure` in a module the server and the browser both import
(`src/theme/setup.ts`, called first in the entry).

## What is left for later rounds

Every component of `@gild-ui/react` is here. Left: `LayoutProvider`, `useMediaQuery`, `useStyleValue`,
`withStyle` and `withTheme` (a Vue component does not need the last two), the development warnings of the
web provider (an unconfigured engine, a theme's `components` checked against the catalog), and the
`./server` entry. `src/exports.test.ts` holds each entry's names to the contract lists
(`packages/contract/exports/vue.json` against `react.json`) and lists what is left.

## Tests

- `vitest` with `@vue/test-utils` in jsdom; `src/server.test.ts` runs in Node. The setup file configures the
  engine for each test, as an app's setup module does, and removes what a test left in the document.
- `src/testing/css.ts` has `rulesOf(element)`, the CSS rules of an element's classes as the engine wrote
  them, and the `mountComponent` helpers. A test asserts what reached the element: attributes, classes, rules.
- 100% coverage of `src`. The shared files are covered by `@gild-ui/shared`'s own tests.
- `pnpm test:types` builds the packages the type tests read, then type-checks `type-tests/` against the built
  declarations. The tests that compare this package with `@gild-ui/react` are in `packages/contract`.

## Storybook

The package has a Storybook of its own, with Storybook's Vue 3 framework (`@storybook/vue3-vite`, the same
major as `@gild-ui/react`'s), set up as the web's is ([`../react/design-system.md`](../react/design-system.md),
"Storybook"): no React in it.

- `pnpm storybook` serves it on port 6008 (React's is on 6007), `pnpm build:storybook` builds it to
  `storybook-static/`.
- **The same toolbar**: the Theme (`lightTheme`, `darkTheme`; dark by default), the Direction (left to right,
  right to left, the `dir` of `<html>`) and the `rtl()` plugin, on or off (the engine is configured once, so
  switching it reloads the preview). The decorator wraps each story in `ThemeProvider`; each story's frame is
  painted in the theme's `background.default`, and the docs pages keep Storybook's look. `.storybook/preview.ts`.
- **A story file for each story file of `@gild-ui/react`**, `src/<Name>/<Name>.stories.ts`: the same title, story
  names, args, argTypes and play functions, so the two Storybooks compare side by side. The stories are render
  functions with `h()`: the default slot for `children`, slots for the props that are nodes, `v-model` for the
  controlled stories. `Direction` and `ThemeProvider` have stories here that the web's have not.
- **The helpers are the web's, in Vue**: `src/testing/stories/` has the argTypes (`storiesArgs.ts`), the option
  lists (`storiesOptions.ts`), `exampleArgs` and `renderChildren` (a catalog example as a story's args, and
  `children` as the default slot), the color rows of the toggles and the transition toggle.
- **No docgen**: `vue-component-meta` reads the TypeScript JS API, which TypeScript 7 has none of, and
  `vue-docgen-api` is deprecated; each story's argTypes say what its controls are.
- `pnpm test:storybook` runs every story's play function and accessibility check (`a11y.test: 'error'`) in
  Chromium, twice: the `storybook` project of `vitest.config.ts` in `darkTheme`, `storybook-light` in
  `lightTheme`. `pnpm test` and `pnpm test:coverage` run them too, as in CI.
- **Chromatic**: `.github/workflows/chromatic.yml` publishes it to a project of its own (the secret
  `CHROMATIC_VUE_PROJECT_TOKEN` of the `chromatic` environment), in the modes the preview names.
- A new component adds its story file.

## Adding a component

1. Its own props, slots, owner state and theme config are in `packages/shared/src/props/<Name>.ts`; its
   `src/<Name>/<Name>.types.ts` adds Vue's part, and its key goes in `src/themeComponents.ts`.
2. Write `src/<Name>/<Name>.ts` with `defineComponent` over the props of its `.types.ts`, the styles of
   `packages/shared/src/styles/<Name>.ts` (the web's, the same CSS in the same order), and the slots it needs;
   add `src/<Name>/index.ts` and a README with a "Vue" section.
3. Add the entry to `exports` and `publishConfig.exports`, tests, a case in `src/parity.test.ts` and a line in
   `type-tests/same-api/index.ts` of `packages/contract`, and the names to `contract/exports/vue.json`.
4. Port its story file of `@gild-ui/react` to `src/<Name>/<Name>.stories.ts` (see "Storybook").
