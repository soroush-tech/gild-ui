# Vue package conventions

`@gild-ui/vue` is Gild UI for Vue, a platform package of the family ([`../packages.md`](../packages.md)):
**the same component names, props, slots, owner states and themes as [`@gild-ui/react`](../react)**, as Vue
components over UmberStyle's Vue binding. It follows [`../packages.md`](../packages.md) (layout,
`publishConfig` dist-swap, 100% coverage, the lockstep version) and, for what a component is,
[`../react/design-system.md`](../react/design-system.md).

## One declaration of the props

A component's props are declared once, in `packages/react/src/<Name>/<Name>.types.ts`, and used by both packages.

- **No package re-exports another.** `@gild-ui/vue` does not depend on `@gild-ui/react`: its build _compiles_
  the shared `*.types.ts` files of `../react/src` in (relative imports, `../../../react/src/...`) and, for
  the values it takes from them (`baseTheme`, `ModalManager`, `derivedBy`, the input styles), the few
  framework-free modules. It depends on `@gild-ui/core`, `@soroush.tech/styled-system` and
  `@umber-style/vue` by name. `@gild-ui/react` is a dev dependency, for the type test and the markup test.
- **`#overrides`** is the one module the shared types name that differs by package: the type of `style` (an
  entry of the binding's sheet) and of `slotProps`. A shared file takes it by a subpath import; this package
  resolves it to `src/overrides.ts` (`tsconfig.json` `paths`, `tsdown.config.ts` `alias`).
- **The Vue props are derived, never copied.** `src/props.ts` has the derivation: `SharedProps<Shared,
  Replaced>` is the shared interface without the members that have another form in Vue, and
  `Listeners<Attributes>` adds the listeners of Vue's own attributes (`ButtonHTMLAttributes`, ...):

  ```ts
  export type ButtonProps = SharedProps<
    SharedButtonProps,
    'startIcon' | 'endIcon' | 'loadingIndicator'
  > &
    Listeners<ButtonHTMLAttributes>
  ```

  A new prop goes in the `.types.ts` file; the Vue type has it with no further change. What the runtime
  needs (below) is declared next to the component.

- **`@types/react` is a dependency** of the package: the shared types name React's attribute types
  (`ButtonHTMLAttributes`, `ReactNode`), and the built declarations import them. Without them in an app, the
  members that come from them are `any`.
- **`type-tests/sameApi.ts`** (`pnpm test:types`) proves, for each of the six components, that every prop of
  `@gild-ui/react` with a Vue form of the same name has an `Equal` value type, that Vue adds only its
  listeners, `class` and what is listed, that the slots are `default` and the `ReactNode` props, and that the
  theme types and the options of `configure` are the same declarations. The exceptions are written once, in
  that file.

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
- **The markup is the web's.** `src/parity.test.ts` renders each component here and in `@gild-ui/react` for
  the same props and compares the trees: the same elements, attributes and classes (a class name is made from
  its CSS, so equal classes are equal styles). A new component adds its cases there.

## The theme and the engine

- **`ThemeProvider`** takes `theme` and `defaults` as the web's, and the content as the default slot. The
  outermost provider renders no element and declares its theme on `:root`; a nested one renders a wrapper
  (`as`, `class`, `id`). `Modal` repeats the wrapper around its teleported content (`ThemeScope`).
- **`configure`** (`@gild-ui/vue/engine`) takes `serverTheme`, `cache`, `prefix` and `plugins`, as the web's, once, before
  the first render. A theme the app registers (`Register` of `@gild-ui/core/theme`) types `useTheme`,
  `ThemeProvider` and `configure` through `src/bridge.ts`, which is the one place this package fills the
  engine's registries.
- **Right to left is the plugin's.** `plugins: [rtl()]` (`rtl` and `dir` come from `@gild-ui/vue/engine`) has every class hold both directions; `Direction` (`@gild-ui/vue/Direction`) is the engine's own, a wrapper that takes no space, and has no `DirectionProps` type (the engine gives its Vue form none). The components write nothing for it beyond what `@gild-ui/react` does.
- **A style function's theme is `StyleTheme`** (`@gild-ui/vue`), the web's type: tokens are variable references, the parts that are not CSS values keep their types. `styled` forwards the attributes of an element, whose `style` is typed `StyleValue`; a wrapper declares `style` as a prop and passes it on, and takes it out of the attributes it spreads.
- **The theme is CSS variables.** `useTheme().value` is the real theme (the object); a style function gets the
  engine's view of it, whose tokens are variable references. `theme.components` is read from the real theme.
- **No inline styles, no `style` attribute.** `style` takes entries of `StyleSheet.create` (or a list of
  them), which become classes; a style object is a type error.

## Server rendering

`renderToString` of `vue/server-renderer` renders the six components with their classes. The CSS is the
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

The other components of `@gild-ui/react`, with the context some of them give (`ButtonGroup`, `Form` and
`FormControl`, which `Button` and `TextInput` read on the web), `LayoutProvider`, `useMediaQuery`,
`useStyleValue`, `withStyle` and `withTheme` (a Vue component does not need the last two), the development
warnings of the web provider (an unconfigured engine, a theme's `components` checked against the catalog),
and the `./server` entry. `src/exports.test.ts` holds each entry's names to the contract lists
(`packages/contract/exports/vue.json` against `react.json`) and lists what is left.

## Tests

- `vitest` with `@vue/test-utils` in jsdom; `src/server.test.ts` runs in Node. The setup file configures the
  engine for each test, as an app's setup module does, and removes what a test left in the document.
- `src/testing/css.ts` has `rulesOf(element)`, the CSS rules of an element's classes as the engine wrote
  them, and the `mountComponent` helpers. A test asserts what reached the element: attributes, classes, rules.
- 100% coverage of `src`. The shared files are covered by `@gild-ui/react`'s own tests.
- `pnpm test:types` builds the packages the type test reads, then runs `type-tests/sameApi.ts`.

## Adding a component

1. Its props, slots and owner state are in `packages/react/src/<Name>/<Name>.types.ts`.
2. Write `src/<Name>/<Name>.ts` with `defineComponent`, deriving the props with `SharedProps` and
   `Listeners`, the styles from the web component (the same CSS, the same order), and the slots it needs;
   add `src/<Name>/index.ts` and a README with a "Vue" section.
3. Add the entry to `exports` and `publishConfig.exports`, tests, a case in `src/parity.test.ts`, a line in
   `type-tests/sameApi.ts`, and the names to `contract/exports/vue.json`.
