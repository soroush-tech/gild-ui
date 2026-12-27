# @gild-ui/shared

[![npm version](https://img.shields.io/npm/v/@gild-ui/shared.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/shared)
[![coverage](https://codecov.io/gh/soroush-tech/gild-ui/branch/main/graph/badge.svg?flag=shared)](https://app.codecov.io/gh/soroush-tech/gild-ui?flags%5B0%5D=shared)
[![license](https://img.shields.io/npm/l/@gild-ui/shared.svg?cacheSeconds=86400)](./LICENSE)

The framework-neutral code of the Gild UI family, written once: the theme types, the engine options,
each component's own props and styles, the DOM helpers and the markdown parsing. The platform
packages - `@gild-ui/react`, `@gild-ui/react-native`, `@gild-ui/react-hybrid`, `@gild-ui/vue` and the
markdown packages - depend on it and import it, so an app that installs two of them holds one copy of
it.

**An app does not import it.** It installs with the platform package, and every name an app uses is
exported by that package (`@gild-ui/react/Button`, `@gild-ui/vue/Button`); the subpaths of this
package are its own and change with the family, without a migration.

It names no framework: no React, React DOM, React Native or Vue, and no binding of the styling engine.
Its dependencies are `@gild-ui/core`, `@umber-style/core`, `@umber-style/motion`,
`@soroush.tech/styled-system` and the markdown parser.

## What it holds

One module per subpath, `@gild-ui/shared/<folder>/<name>`:

- `theme/` - the theme types the platforms build on (`Theme`, `ThemeShape`, `ComponentConfig`, ...).
- `engine/` - the class prefix and the options `configure` takes on every platform.
- `dom/` - the DOM helpers of the web packages (focus trap, popover position, the modal manager).
- `props/<Name>`, `styles/<Name>`, `elements/<Name>`, `logic/<Name>` - a component's own props, its
  style functions, the options of its styled elements and what it works out from its props.
- `markdown/` - the markdown string to the tree, and the colours of a code block.
- `hybrid/`, `icons/` - what the hybrid package and the icons share.

The declarations of each platform package compile these types in, with `theme.components` typed by
that package's own components.

## Release notes

Each version's notes ship with the package, in
[`release-notes/`](https://github.com/soroush-tech/gild-ui/tree/main/packages/shared/release-notes)
(`node_modules/@gild-ui/shared/release-notes/` once installed).

## License

MIT
