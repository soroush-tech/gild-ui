# @gild-ui/react-core

[![npm version](https://img.shields.io/npm/v/@gild-ui/react-core.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/react-core)
[![coverage](https://codecov.io/gh/soroush-tech/gild-ui/branch/main/graph/badge.svg?flag=react-core)](https://app.codecov.io/gh/soroush-tech/gild-ui?flags%5B0%5D=react-core)
[![license](https://img.shields.io/npm/l/@gild-ui/react-core.svg?cacheSeconds=86400)](./LICENSE)

The React code the React packages of Gild UI share: `@gild-ui/react`, `@gild-ui/react-native` and
`@gild-ui/react-hybrid` depend on it and import it, so the props of a component, the theme-aware
`styled`, the theme hooks, the contexts of the component families and the logic hooks are written
once.

**An app does not import it.** It installs with the platform package, and every name an app uses is
exported by that package (`@gild-ui/react/Typography`, `@gild-ui/react-native/Typography`); the subpaths
of this package are its own and change with the family, without a migration.

## What it holds

- The props of every component (`<Name>/<Name>.types`), and the map of `theme.components` they make.
- `styled`, the engine's `styled` with the theme's `components[name]` (`styleOverrides`, `variants`),
  and the one module that re-exports the engine (`styleEngine`).
- `useDefaultProps`, the props of `ThemeProvider` and the options of `configure`.
- The contexts of the component families (`Tabs`, `Menu`, `Table`, `FormControl`, ...) and the logic
  hooks (`usePagination`, the table's hooks, `useNumberInput`, `useTransition`, ...).
- The components React Native renders from the web's source: `Typography`, `View`, `Flex`,
  `FormControl`, `FormHelperText`, `NavTree`.

## Two builds

`dist/web` runs on the web's binding of the styling engine; `dist/native`, picked by the `react-native`
condition, on the binding for phones. `@gild-ui/react-core/native/<entry>` is the same build for phones by
path, with no condition: `@gild-ui/react-native` imports it so, because a bundle of the web (Expo's, over
react-native-web) sets no `react-native` condition. The bindings and `react-native` are optional peers:
the platform package brings the one it uses. The declarations of each platform package compile these types in,
typed for that platform.

## Release notes

Each version's notes ship with the package, in
[`release-notes/`](https://github.com/soroush-tech/gild-ui/tree/main/packages/react-core/release-notes)
(`node_modules/@gild-ui/react-core/release-notes/` once installed).

## License

MIT
