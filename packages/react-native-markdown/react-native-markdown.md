# React Native markdown package conventions

`@gild-ui/react-native-markdown` is the markdown viewer of Gild UI for React Native, the phone counterpart of
[`@gild-ui/react-markdown`](../react-markdown): **the same component names, props, theme slots and theme
configuration**, drawn as native views and texts with [`@gild-ui/react-native`](../react-native). It follows
[`../packages.md`](../packages.md) (layout, `publishConfig` dist-swap, 100% coverage, the lockstep version),
[`../react-markdown/markdown.md`](../react-markdown/markdown.md) for what the markdown components are, and
[`../react-native/react-native.md`](../react-native/react-native.md) for what a phone does differently.

## What is in this release

`Preview` and `CodeBlock`, the viewers. The editor (`Control`, `Toolbar`, `Editor`), live editing (`LiveEdit`)
and Mermaid diagrams are **not in this release**: they follow under
[#122](https://github.com/soroush-tech/gild-ui/issues/122) once the viewer is proven, and
`src/exports.test.ts` lists each name left out. A ` ```mermaid ` fence is drawn as an ordinary code block, and
`slotProps.mermaid` does not exist.

## Parsing is shared, rendering is native

The markdown string to the tree is **one module**, in `@gild-ui/shared`:
`markdown/parseMarkdown` (`remark-parse`, `remark-gfm`, `remark-rehype`, `rehype-slug`,
`rehype-highlight`: the highlighter runs without a DOM, so a phone has the same tokens) with the table of
what each element takes (`markdown/elements`). `@gild-ui/react-markdown` renders its tree through
`react-markdown` and does not import them; this package walks the same tree itself.

- **No package re-exports another.** This package _imports_ those modules (`@gild-ui/shared` is a
  dependency, its types compiled into the declarations by `tsdown.config.ts`, as `../packages.md` says) and
  gets the parser libraries through it. It imports no file of `@gild-ui/react-markdown`, which is a dev dependency for the type test only, and
  no package of the engine: `styled` is `@gild-ui/react-native`'s.
- **A phone draws text in a `Text` and the rest in a `View`.** `src/Preview/render.tsx` makes a block of
  views of its blocks, and the inline content of a block one `Typography` with the rest nested in it. A table
  is rows of views; a list item a row of a marker and a column; a task a checkbox glyph with the role
  `checkbox`.
- **Code colours.** `src/syntax.ts` is the CSS of `markdown/codeBlockSyntax` of `@gild-ui/shared` as data (a phone has no selectors):
  which colour of `theme.syntax` a highlight class takes, with the same precedence. Each token is a text of
  its own colour. The font is the platform's monospace (`src/mono.ts`): `theme.syntax.font` is a web stack.
- **A named root is themed by `styled` of `@gild-ui/react-native`**: `styled(View, { name: 'Quote' })` takes
  `theme.components.Quote` (`styleOverrides` by slot, `variants`) after its own styles, as on the web.
- **Parts for what `@gild-ui/react-native` lacks** (`src/Preview/parts.ts`): a link, a quote, an image and the parts
  of a table. When `@gild-ui/react-native` ships one, `render.tsx` takes it from there and the part goes.
- **No clipboard.** React Native has no clipboard of its own, so `CodeBlock` has no copy button.
- **A web unit a phone cannot read is replaced**: `gutterBottom` (half an em) is the space token `1`, the rule
  of `hr` is one point.

## Tests

`vitest` runs jsdom with `react-native` answered by `vitest.react-native.ts` (the stand-in of
`@gild-ui/react-native`, with a `ScrollView` and an `Image.getSize` added); `vitest.config.ts` resolves what the
sources of `@gild-ui/react-native` need as that package does. A test reads what reached the native element.
100% coverage of `src`; the shared modules are covered by `@gild-ui/shared`'s tests.
`type-tests/sameApi.ts` holds the props to the React package's (`pnpm test:types`), and
`type-tests/augmentation.ts` the theme wiring through the built declarations.
