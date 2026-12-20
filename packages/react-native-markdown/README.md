[![npm version](https://img.shields.io/npm/v/@gild-ui/react-native-markdown.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/react-native-markdown)
[![coverage](https://codecov.io/gh/soroush-tech/gild-ui/branch/main/graph/badge.svg?flag=react-native-markdown)](https://app.codecov.io/gh/soroush-tech/gild-ui?flags%5B0%5D=react-native-markdown)
[![license](https://img.shields.io/npm/l/@gild-ui/react-native-markdown.svg?cacheSeconds=86400)](./LICENSE)

## The markdown viewer of Gild UI for **React Native**

`Preview` renders a markdown string as native views and texts - headings, emphasis, lists, task lists,
links, block quotes, tables, images and code - with the primitives of
[`@gild-ui/react-native`](../react-native), and `CodeBlock` is the code surface it uses. They have the
names, props, theme slots and theme configuration of [`@gild-ui/react-markdown`](../react-markdown).

```sh
npm install @gild-ui/react-native @gild-ui/core @gild-ui/react-native-markdown
```

It needs `react` `^19.2.8`, `react-native` `>=0.76.0` and `@gild-ui/react-native` (a peer: the theme exists
once in an app).

```tsx
import { ThemeProvider } from '@gild-ui/react-native/ThemeProvider'
import { Preview } from '@gild-ui/react-native-markdown/Preview'
import { themes } from './theme/themes'

export function Article() {
  return (
    <ThemeProvider theme={themes.light}>
      <Preview>
        {
          '# Hello\n\nRendered through your **theme** - tables, `code`, and [links](https://soroush.tech).'
        }
      </Preview>
    </ThemeProvider>
  )
}
```

## On a phone

- **Links** open through React Native's `Linking`; an address that is not `http`, `https`, `mailto`,
  `irc`, `ircs`, `xmpp` or relative is not opened. A link is underlined (there is no hover).
- **Images** use React Native's `Image`, as wide as their column, with the ratio of the picture once
  `Image.getSize` has read it (16:9 until then).
- **Tables** are rows of views, a cell for each column, with the alignment of the column.
- **Code** is set in the platform's monospace font (`Menlo` on iOS, `monospace` on Android), in a surface
  that scrolls sideways, coloured by the highlight tokens of `theme.syntax` (`syntaxDark`, `syntaxLight`);
  `theme.syntax.font`, a stack of the web, is not used. There is no copy button: React Native has no
  clipboard of its own.
- **Task lists** show a checkbox glyph a screen reader reads as a read-only checkbox.
- A web margin of half an em (`gutterBottom`) is a space token here.

`MarkdownPreview` and `CodeBlock` (slots `root` and `surface`) are keys of `theme.components`, typed once an
entry of the package is imported.

## What is not in this release

The editor (`Control`, `Toolbar`, `Editor`), live editing (`LiveEdit`) and Mermaid diagrams are not in
this package yet: they follow under
[#122](https://github.com/soroush-tech/gild-ui/issues/122) once the viewer is proven. A ` ```mermaid `
fence is drawn as a code block. Raw HTML in the source is shown as text, as in the React package.

See [`react-native-markdown.md`](./react-native-markdown.md) for how it shares the parsing with the React
package.

## Release notes

What changed in each version is on [the releases page](https://gild-ui.soroush.design/react-native/markdown/releases/) and in [`release-notes/`](https://github.com/soroush-tech/gild-ui/tree/main/packages/react-native-markdown/release-notes), one file per version, which the package ships too:
`node_modules/@gild-ui/react-native-markdown/release-notes/`.
