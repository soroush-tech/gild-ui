# Vue markdown package conventions

`@gild-ui/vue-markdown` is the markdown viewer of Gild UI for Vue, the Vue counterpart of
[`@gild-ui/react-markdown`](../react-markdown): **the same component names, props, theme slots and theme
configuration**, drawn with [`@gild-ui/vue`](../vue). It follows [`../packages.md`](../packages.md) (layout,
`publishConfig` dist-swap, 100% coverage, the lockstep version), [`../react-markdown/markdown.md`](../react-markdown/markdown.md)
for what the markdown components are, and [`../vue/vue.md`](../vue/vue.md) for how a component is written in Vue.

## What is in this release

`Preview` and `CodeBlock`, the viewers. The editor (`Control`, `Toolbar`, `Editor`), live editing (`LiveEdit`) and
Mermaid diagrams are **not in this release**: they follow under
[#123](https://github.com/soroush-tech/gild-ui/issues/123) once the viewer is proven, and
`src/exports.test.ts` lists each name left out. A ` ```mermaid ` fence is drawn as an ordinary code block, and
`slotProps.mermaid` does not exist.

## Parsing is shared, rendering is Vue

The markdown string to the tree is **one module**, in `@gild-ui/shared`:
`markdown/parseMarkdown` (the pipeline of `Preview`: `remark-parse`, `remark-gfm`, `remark-rehype`,
`rehype-slug`, `rehype-highlight`, markup in the source kept as text) with the table of what each element
takes (`markdown/elements`: the props of `Typography` and `View` for each tag, the reading of a node, the
check of an address). `@gild-ui/react-markdown` renders its tree through `react-markdown` and does not
import them; this package walks the same tree itself.

- **No package re-exports another, and no React.** As `@gild-ui/vue` does, this package _imports_ those
  modules (`@gild-ui/shared` is a dependency, its types compiled into the declarations by
  `tsdown.config.ts`), and gets the parser libraries through it. `markdown/codeBlockSyntax` (the CSS of the highlight tokens) and `markdown/codeBlockData`
  (`syntaxDark`, `syntaxLight`, and the core's `ThemeSyntax`) are shared the same way. It has no React in its dependencies,
  sources, tests or built files: the guard `vue-without-react` of `packages/contract` holds it.
- **The tree walker is `src/Preview/render.ts`**: one function for each kind of node, `h` of Vue, and
  the `slotProps` of the element merged over its defaults. A new element is a case of `renderElement`.
- **Parts for what `@gild-ui/vue` lacks** (`src/Preview/parts.ts`): a link, a quote, an image, the checkbox of a
  task and the parts of a table are drawn with the markup of the web components and their own CSS. When
  `@gild-ui/vue` ships one, `render.ts` takes it from there and the part goes.
- **`src/props.ts`, `src/icons.ts`** hold what `@gild-ui/vue` does not export and this package needs: the
  merge of overrides and the declaration of props, and the two icons of the copy control.

## The same markup, tested in `packages/contract`

`src/markdownParity.test.ts` of `packages/contract` (which depends on both packages, so this one needs no
React) renders each document with `@gild-ui/react-markdown` (`react-dom/server`) and with this package
(`vue/server-renderer`) and compares the trees: every element, attribute and text, the classes that are
not made by the engine, and the engine's classes on the elements `Typography` and `View` draw. What is not
compared, and why, is written at the top of the file. A new element adds a document there.

## The theme

`MarkdownPreview` and `CodeBlock` are registered on `ThemeComponents` of `@gild-ui/vue` by one `declare module`
block in `src/themeTypes.ts`, which every entry imports; the file also imports `@gild-ui/core/syntax`, the core's
declaration of `theme.syntax`, which the three markdown packages share. A
theme that renders `CodeBlock` must merge `syntaxDark` or `syntaxLight`. `type-tests/augmentation.ts` holds
the wiring through the built declarations; `type-tests/same-api-markdown` of `packages/contract` holds the props
to the React package's.

## Tests

`vitest` with `@vue/test-utils` in jsdom; the setup file configures the engine with a theme that has the syntax
colours. 100% coverage of `src` (the shared modules are covered by `@gild-ui/shared`'s tests).
`pnpm test:types` builds what the type tests read.
