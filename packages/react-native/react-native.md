# React Native package conventions

`@gild-ui/react-native` is Gild UI for React Native, a platform package of the family
([`../packages.md`](../packages.md)): **the same component names, props, slots, owner states and themes as
[`@gild-ui/react`](../react)**, drawn with the platform views. It follows
[`../packages.md`](../packages.md) (layout, `publishConfig` dist-swap, 100% coverage, the lockstep
version) and, for what a component is, [`../react/design-system.md`](../react/design-system.md).

## One source, split where the platform needs it

Three kinds of file, and nothing is written twice that need not be:

| Kind                                                              | Lives in                                   | Example                                                    |
| ----------------------------------------------------------------- | ------------------------------------------ | ---------------------------------------------------------- |
| **Shared**: types, and a component with nothing platform-specific | `@gild-ui/react-core`, a dependency        | `View.types.ts`, `View.tsx`, `Flex.tsx`, `Typography.tsx`  |
| **Base elements**: a web tag and what it is on a phone            | `react-core/src/platform/styled.native.ts` | `div` is `View`, `span` is `Text`, `button` is `Pressable` |
| **Native**: a component deeply different on a phone               | `src/<Name>/<Name>.native.tsx`             | `Button`, `TextInput`, `Modal`                             |

- **`*.types.ts` is always shared.** The props, slot names, owner state and theme config of a component
  are one declaration, imported by both implementations. A new component's props go in its `.types.ts`,
  not in its component file; `src/<Name>/index.ts` of this package exports the same names the web entry does.
- **No package re-exports another.** `@gild-ui/react-native` does not depend on `@gild-ui/react`: it
  imports the shared source from `@gild-ui/react-core` by name (`@gild-ui/react-core/style/styled`), and
  depends on it, `@gild-ui/core`, `@gild-ui/shared`, `@soroush.tech/styled-system` and
  `@umber-style/react-native` by name. The type test reads `@gild-ui/react`'s build by path.
- **A shared source is written for the web and answered for a phone.** It imports four names that
  mean something else on a phone. The two engine names are answered by react-core's build for phones
  (`dist/native`), which this package's built code imports by path, `@gild-ui/react-core/native/<entry>`
  (`tsdown.config.ts` writes it after the build), not by the `react-native` condition: a bundle of the
  web sets none, and Expo's web bundle (react-native-web) runs the package with no resolver of the app
  (the guard `phone-builds` of `packages/contract`). They are answered in this package's declarations (`tsdown.config.ts`)
  and tests (`vitest.config.ts`) by the same modules of `react-core/src/platform`; `#overrides` and
  `#bridge` by this package's own modules in the compiler (`tsconfig.json`, `paths`), the declarations and
  the tests:

  | Imported by the shared source                     | Answered by                       | What it is                                                                                              |
  | ------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------- |
  | `@umber-style/styled`                             | `react-core/.../styled.native.ts` | `styled` over the base elements, with `as`, `data-testid`, `onClick` and text input props mapped        |
  | `@umber-style/react`                              | `react-core/.../engine.native.ts` | the binding for phones (`useTheme`, `alpha`, ...); `getEngine`, `useStyleValue` and `ThemeScript` throw |
  | `#overrides` (`imports` of `@gild-ui/react-core`) | `platform/overrides.ts`           | `style` and `slotProps`: the same shapes, with the binding's own style entries                          |
  | `#bridge` (`imports` of `@gild-ui/react-core`)    | `bridge.ts`                       | the registration of the themes with the engine and the style props, read by `styleEngine`               |

  `#overrides` and `#bridge` are the modules whose _types_ differ between platforms, so a shared file
  takes them by a subpath import. A new shared file imports `mergeOverrides` and the override types from
  `#overrides`, never from `../style/overrides`. `#bridge` keeps react-core's registration with the web's
  binding (`theme/bridge.ts`) out of this package's declarations, which compile in the web binding's
  types: an augmentation of a package bundled into the declarations reaches nothing, and the build
  rejects it.

- **A prop's meaning on a phone is the base element's job.** Mapping a web prop to a native one
  (`onClick` to `onPress`, `type="password"` to `secureTextEntry`) goes in react-core's
  `platform/styled.native.ts`, once, so
  every component gets it. A component's own `.native.tsx` only holds what is specific to it.
- **Nothing in `@gild-ui/react` knows this package.** Its public types and behaviour are the same
  with and without it; the shared files keep their types in `.types.ts` and their override imports at
  `#overrides`, in `@gild-ui/react-core`.

## What a phone does differently

- **Real values.** The binding gives the styles the theme as numbers and hex: no CSS variables, classes,
  pseudo-classes (`:hover`, `:focus-visible`), `transition` or `calc()`. A look that needs one is written
  with `at(state('pressed'), ...)` in a `.native.tsx`; a shared source has none.
- **`undefined` is a value.** A later style whose key is `undefined` replaces an earlier one on a phone
  (the web drops it): never write `{ width: undefined }` to mean nothing.
- **`em` is a length of a styled component only.** The binding reads it against the element's font size,
  else the text size above it, else 16 points with a development warning; an entry of `StyleSheet.create`,
  `css()` or `useStyle` takes none (the value is left out, with a warning).
- **`style` entries are the binding's** (`StyleSheet` of this package), the one member of the props
  whose type differs from the web's (`type-tests/sameApi.ts` checks the rest, `Equal`).
- **`className` is accepted and ignored**, so one screen compiles for both platforms. **`data-*` is the
  element's `dataSet`** (`@gild-ui/shared/hybrid/dataSet`): react-native-web writes it back as `data-*`
  attributes on the web build of an app (Expo's), so a tool finds an element there by its attributes, and a
  native view ignores it. `data-testid` is `testID`. The base elements map it in `withTags`, and the
  transitions (`Fade`, `Grow`, `Slide`, `Zoom`) give theirs to their `View`, whose filter is the phone's
  list of props (`transitionViewShouldForwardProp`), not the web's.
- **Every prop a phone cannot use is accepted and documented** in the "React Native" section of its
  component README. A prop is never removed from the type.

- **`styled` is the web's, exported.** The root and `/styled` export `styled` of `@gild-ui/react-core/style/styled`
  (the theme's `components[name]` by `name` and `slot`) over react-core's `platform/styled.native.ts`, so React Native markdown and
  an app write their roots as on the web. On a native element (a tag, `View`, `Text`, `Pressable`, `Image`,
  `TextInput`) a prop reaches it when the native views know it; on a component (`Button`, `View` of this
  package) every prop but what its `shouldForwardProp` filters out, so its own props (`variant`, `bg`) stay.
  A key that is `undefined` is not passed, so it never replaces a default of the component (`role`).
  Styling a component that this `styled` made (`styled(Flex)`, `styled(View)`) makes one element of both,
  as the web's engine does: the inner tag, its styles and the new ones, and both filters, so the inner
  component's style props (`width` of `View`) are read. A component it did not make (`Typography`) is
  given its `as`, which the binding would otherwise take to replace it.
- **Animation is optional.** `configure({ animated })` gives the binding its motion driver, `animated` of
  `@gild-ui/react-native/animated` (the binding's, re-exported), which runs the `transition*` and
  `animation*` keys through `react-native-reanimated`. It and `react-native-worklets` are optional peers, at
  the ranges the binding supports: an app without them does not import the entry, and a transition changes
  at once. `type-tests/sameApi.ts` leaves `animated` out of the options it holds to the web's. The motion
  hooks of `@gild-ui/react-native/motion` (the motion package's `/react-native`) import both libraries, so
  the entry needs them too; the tests answer them with `vitest.reanimated.ts`.
- **A size that pushes content changes at once.** No component moves a `width` or a `height` frame by frame:
  Collapse writes its size at once and spreads `useLayoutTransition({ duration, easing, isOptional: true })` of
  `@umber-style/motion/react-native/layout` on its root, so the platform animates the change of its frame with
  the driver's layout transition. That subpath imports neither library, so the component's entry needs
  neither; with no driver there are no props and no warning. The test drivers (`src/testing/animation.ts`,
  `testDriver` of `src/transition/describeTransition.tsx`) give `layoutTransition()`. The Sidebar's rail width
  changes at once too, and its root, rail and panel take one layout transition: they are `Flex`es, whose
  `layout` is the page frame, so the hook takes `prop: 'layoutTransition'` and the binding gives the value
  to the platform view as `layout` (the `motion` skill).
- **Drawing is optional.** `Icon` and `CircularProgress` draw with `react-native-svg`, an optional peer
  (`>=15`) kept external in the build, through `src/platform/svg.tsx`, the one module that imports it: an
  app that imports neither needs nothing. The tests answer it with `src/testing/svg.tsx`.

- **Right to left is `Direction` and the plugin.** `Direction` sets the platform's `direction` of a subtree, which mirrors layout; `configure({ plugins: [rtl()] })` (from `@gild-ui/react-native/engine`) also flips a `translateX`, the width of a shadow offset and `textAlign`, and resolves `dir()`. The components of this package add nothing of their own. `plugins` is typed `NativePlugin[]`: the web's `CachePlugin` has no `native`.

## Tests

- `vitest.config.ts` runs jsdom with `react-native` answered by `vitest.react-native.ts`: host
  components that render a `div` and record their props under `testID` (`hostProps`, `hostsOf`,
  `painted`, `call`, `finger`), as the binding's own tests do. A test reads what reached the native
  element - accessibility props, the style as real values, `slotProps` - and calls its handlers.
- 100% coverage of `src`. The shared files are covered by `@gild-ui/react`'s own tests.
- `type-tests/sameApi.ts` (`pnpm test:types`) proves the props of every shipped component equal
  `@gild-ui/react`'s; `src/exports.test.ts` holds each entry's names to the contract lists
  (`packages/contract/exports/react-native.json` against `react.json`).

## Adding a component

1. Its props, slots and owner state are in `packages/react-core/src/<Name>/<Name>.types.ts`, with
   `slotProps` and `style` from `#overrides`.
2. If `<Name>.tsx` has nothing platform-specific, move it to `@gild-ui/react-core` and add
   `src/<Name>/index.ts` that re-exports it. Otherwise write `src/<Name>/<Name>.native.tsx` over the same props.
3. Add the entry to `exports` and `publishConfig.exports`, a README with a "React Native" section,
   tests, a line in `type-tests/sameApi.ts`, and the names to `contract/exports/react-native.json`.
