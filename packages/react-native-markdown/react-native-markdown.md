# React Native markdown package conventions

`@gild-ui/react-native-markdown` is the markdown viewer of Gild UI for React Native, the phone counterpart of
[`@gild-ui/react-markdown`](../react-markdown): **the same component names, props, theme slots and theme
configuration**, drawn as native views and texts with [`@gild-ui/react-native`](../react-native). It follows
[`../packages.md`](../packages.md) (layout, `publishConfig` dist-swap, 100% coverage; a version of its own until its platform has every component, then the family's),
[`../react-markdown/markdown.md`](../react-markdown/markdown.md) for what the markdown components are, and
[`../react-native/react-native.md`](../react-native/react-native.md) for what a phone does differently.

## What is in this release

`Preview` and `CodeBlock`, the viewers. The editor (`Control`, `Toolbar`, `Editor`), live editing (`LiveEdit`)
and Mermaid diagrams are **not in this release**: they follow under
[#122](https://github.com/soroush-tech/gild-ui/issues/122) once the viewer is proven, and
`src/exports.test.ts` lists each name left out. A ` ```mermaid ` fence is drawn as an ordinary code block, and
`slotProps.mermaid` does not exist.

## Parsing is shared, rendering is native

The markdown string to the tree is **one module**, in the web package:
`../react-markdown/src/tree/parseMarkdown.ts` (`remark-parse`, `remark-gfm`, `remark-rehype`, `rehype-slug`,
`rehype-highlight`: the highlighter runs without a DOM, so a phone has the same tokens) with the table of
what each element takes (`../react-markdown/src/tree/elements.ts`). `@gild-ui/react-markdown` renders its tree
through `react-markdown` and does not import them; this package walks the same tree itself.

- **No package re-exports another.** This package _compiles_ those modules in (relative imports,
  `../../../react-markdown/src/tree/...`) and depends on the parser libraries by name. `@gild-ui/react-markdown` is
  a dev dependency, for the type test only.
- **A phone draws text in a `Text` and the rest in a `View`.** `src/Preview/render.tsx` makes a block of
  views of its blocks, and the inline content of a block one `Typography` with the rest nested in it. A table
  is rows of views; a list item a row of a marker and a column; a task a checkbox glyph with the role
  `checkbox`.
- **Code colours.** `src/syntax.ts` is the CSS of `CodeBlock.syntax.ts` as data (a phone has no selectors):
  which colour of `theme.syntax` a highlight class takes, with the same precedence. Each token is a text of
  its own colour. The font is the platform's monospace (`src/mono.ts`): `theme.syntax.font` is a web stack.
- **`src/styled.ts`** is the theme customization of `styled` of `@gild-ui/react` (`theme.components[name]`:
  `styleOverrides` by slot, `variants`) for the binding's own `styled`, because `@gild-ui/react-native` does
  not export `styled` yet. When it does, the file goes.
- **Parts for what `@gild-ui/react-native` lacks** (`src/Preview/parts.ts`): a link, a quote, an image and the parts
  of a table. When `@gild-ui/react-native` ships one, `render.tsx` takes it from there and the part goes.
- **No clipboard.** React Native has no clipboard of its own, so `CodeBlock` has no copy button.
- **A web unit a phone cannot read is replaced**: `gutterBottom` (half an em) is the space token `1`, the rule
  of `hr` is one point.

## Tests

`vitest` runs jsdom with `react-native` answered by `vitest.react-native.ts` (the stand-in of
`@gild-ui/react-native`, with a `ScrollView` and an `Image.getSize` added); `vitest.config.ts` resolves what the
sources of `@gild-ui/react-native` need as that package does. A test reads what reached the native element.
100% coverage of `src`; the shared modules are covered by `@gild-ui/react-markdown`'s tests.
`type-tests/sameApi.ts` holds the props to the React package's (`pnpm test:types`), and
`type-tests/augmentation.ts` the theme wiring through the built declarations.
