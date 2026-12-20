[![npm version](https://img.shields.io/npm/v/@gild-ui/vue-markdown.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/vue-markdown)
[![coverage](https://codecov.io/gh/soroush-tech/gild-ui/branch/main/graph/badge.svg?flag=vue-markdown)](https://app.codecov.io/gh/soroush-tech/gild-ui?flags%5B0%5D=vue-markdown)
[![license](https://img.shields.io/npm/l/@gild-ui/vue-markdown.svg?cacheSeconds=86400)](./LICENSE)

## The markdown viewer of Gild UI for **Vue**

`Preview` renders a markdown string with the components of [`@gild-ui/vue`](../vue), and `CodeBlock` is
the syntax-highlighted code surface it uses. They have the names, props, theme slots and theme
configuration of [`@gild-ui/react-markdown`](../react-markdown), and the markup of `Preview` is the same for
the same document.

```sh
npm install @gild-ui/vue @gild-ui/core @gild-ui/vue-markdown
```

It needs `vue` `^3.5.0` and `@gild-ui/vue` (a peer: the theme exists once in an app).

```vue
<script setup lang="ts">
import { ThemeProvider } from '@gild-ui/vue/ThemeProvider'
import { Preview } from '@gild-ui/vue-markdown/Preview'
import { themes } from './theme/themes'

const source =
  '# Hello\n\nRendered through your **theme** - tables, `code`, and [links](https://soroush.tech).'
</script>

<template>
  <ThemeProvider :theme="themes.light">
    <Preview>{{ source }}</Preview>
  </ThemeProvider>
</template>
```

The markdown source is the **default slot** (the `children` of the React component). Every other prop is
the same: `slotProps` and `style`.

## The theme

`CodeBlock` colours its code from `theme.syntax`, which a theme must have: merge `syntaxDark` or
`syntaxLight` (exported by `@gild-ui/vue-markdown/CodeBlock`), or your own.

```ts
import { createTheme, lightTheme } from '@gild-ui/core/theme'
import { syntaxLight } from '@gild-ui/vue-markdown/CodeBlock'

export const light = createTheme(lightTheme, { syntax: syntaxLight })
```

`MarkdownPreview` and `CodeBlock` (slots `root` and `surface`) are keys of `theme.components`, typed once an
entry of the package is imported.

## What is not in this release

The editor (`Control`, `Toolbar`, `Editor`), live editing (`LiveEdit`) and Mermaid diagrams are not in
this package yet: they follow under
[#123](https://github.com/soroush-tech/gild-ui/issues/123) once the viewer is proven. A ` ```mermaid `
fence is drawn as a code block. Raw HTML in the source is shown as text, as in the React package.

## Where it differs from the React package

- The source is the default slot, not `children`; `class` is the Vue form of `className`.
- A link, an image, a quote, the checkbox of a task and the parts of a table are drawn by parts of this
  package until `@gild-ui/vue` ships those components: they have the markup of the web components and the
  tokens of the theme. Their `slotProps` values are the Vue props of the primitive that draws them.
- The copy button of `CodeBlock` uses `navigator.clipboard` through a listener of its own.

See [`vue-markdown.md`](./vue-markdown.md) for how it shares the parsing with the React package.

## Release notes

What changed in each version is on [the releases page](https://gild-ui.soroush.design/vue/markdown/releases/) and in [`release-notes/`](https://github.com/soroush-tech/gild-ui/tree/main/packages/vue-markdown/release-notes), one file per version, which the package ships too:
`node_modules/@gild-ui/vue-markdown/release-notes/`.
