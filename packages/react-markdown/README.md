[![npm version](https://img.shields.io/npm/v/@gild-ui/react-markdown.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/react-markdown)
[![npm downloads](https://img.shields.io/npm/dm/@gild-ui/react-markdown.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/react-markdown)
[![coverage](https://codecov.io/gh/soroush-tech/gild-ui/branch/main/graph/badge.svg?flag=react-markdown)](https://app.codecov.io/gh/soroush-tech/gild-ui?flags%5B0%5D=react-markdown)
[![unpacked size](https://img.shields.io/npm/unpacked-size/@gild-ui/react-markdown.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/react-markdown)
[![types included](https://img.shields.io/npm/types/@gild-ui/react-markdown.svg?cacheSeconds=86400)](https://www.npmjs.com/package/@gild-ui/react-markdown)
[![license](https://img.shields.io/npm/l/@gild-ui/react-markdown.svg?cacheSeconds=86400)](./LICENSE)

## A **headless markdown editor and preview**.

Compose a toolbar, a source editor, and a live preview however your UI needs - and every element is styled by your theme. The renderer works standalone too, turning any markdown string into themed components, with support for tables, task lists, strikethrough, autolinks, syntax-highlighted code, and mermaid diagrams.

![The Preview renderer output - a heading, a formatted paragraph, a task list, a blockquote, a code block, a table, and a mermaid sequence diagram, all as themed components](https://raw.githubusercontent.com/soroush-tech/gild-ui/main/packages/react-markdown/src/assets/demo.png)

## Why headless?

Most markdown editors hand you a fixed widget - a bordered box with a toolbar bolted on top and an Edit/Preview toggle you can't move. This one gives you the **pieces** instead:

- **You own the layout.** Put the preview beside the editor, below it, in a modal, or drop it entirely - the parts don't care.
- **You own the state.** The value is yours (`useState`, a form, a store); the editor just reads and writes it.
- **It looks like your app.** Output is themed components - `Typography`, `Link`, `Table`, and its own `CodeBlock` - not unstyled HTML, so it inherits your theme with zero extra CSS.

## Features

- **GitHub-Flavored Markdown** - tables, task lists, strikethrough, and autolinks.
- **Syntax-highlighted code** - fenced blocks are highlighted automatically; unknown languages degrade gracefully.
- **Mermaid diagrams** - a ` ```mermaid ` fence renders as a themed diagram with built-in zoom and pan controls, loaded lazily on the client and falling back to the source until it does.
- **A real editing surface** - Tab-to-indent, selection tracking, caret restoration, formatting buttons, heading and code-language selects, a hover-grid table picker, and a diagram picker that inserts starter templates for 23 mermaid diagram types.
- **Composable parts** - `Control`, `Toolbar`, `Editor`, and `Preview`, coordinated through React context.
- **Themeable to the slot** - restyle the editor, toolbar, and preview through your theme, no forking required.
- **Typed and SSR-safe** - first-class TypeScript, 100% test coverage, no browser globals at module scope. It works in a Next.js server component tree: its entries are client components, so a server component imports and renders them, and the syntax presets (`syntaxLight`, `syntaxDark`) stay plain data for a theme built on the server.

## Install

This package is not a dependency of `@gild-ui/react`: an app that never imports it installs none of its dependencies. Install it beside `@gild-ui/react`, with React:

```sh
# npm
npm install @gild-ui/react @gild-ui/core @gild-ui/react-markdown react react-dom
```

```sh
# pnpm
pnpm add @gild-ui/react @gild-ui/core @gild-ui/react-markdown react react-dom
```

```sh
# yarn
yarn add @gild-ui/react @gild-ui/core @gild-ui/react-markdown react react-dom
```

> **Requires the component library.** This package renders through `@gild-ui/react`, so its components must live inside that library's `ThemeProvider`. If you aren't already using it, [start there first](https://www.npmjs.com/package/@gild-ui/react).

## Quick start

Wrap your app in Gild UI's `ThemeProvider` once, then render markdown anywhere inside it:

```tsx
import { ThemeProvider } from '@gild-ui/react'
import { Preview } from '@gild-ui/react-markdown/Preview'

export function App() {
  return (
    <ThemeProvider>
      <Preview>
        {
          '# Hello\n\nRendered through your **theme** - tables, `code`, and [links](https://soroush.tech) included.'
        }
      </Preview>
    </ThemeProvider>
  )
}
```

That's the whole renderer. To let people _write_ markdown, add the editing parts.

## Editor

The `Editor` works standalone via `value`/`onChange` - no `Control` needed:

```tsx
import { useState } from 'react'
import { Editor } from '@gild-ui/react-markdown/Editor'
import { ThemeProvider } from '@gild-ui/react'

function MarkdownField() {
  const [value, setValue] = useState('# Start writing\n\nJust the source editor - no preview.')

  return (
    <ThemeProvider>
      <Editor value={value} onChange={setValue} />
    </ThemeProvider>
  )
}
```

## A full editor and preview in a split screen

Everything inside `Control` shares one value and selection, so you arrange the panes freely. Here's a toolbar above a side-by-side source and live preview:

```tsx
import { useState } from 'react'
import { Control, Toolbar, Editor, Preview } from '@gild-ui/react-markdown'
import { Flex } from '@gild-ui/react/Flex'

function MarkdownField() {
  const [value, setValue] = useState(
    '# Start writing\n\nType on the left, watch it render on the right. →'
  )

  return (
    <Control value={value} onChange={setValue}>
      <Toolbar />
      <Flex gap={4}>
        <Editor />
        <Preview>{value}</Preview>
      </Flex>
    </Control>
  )
}
```

There is intentionally **no Edit·Split·Preview switch** - which panes to show, and when, is your call.

## The parts

| Part      | Role                                                                              |
| --------- | --------------------------------------------------------------------------------- |
| `Control` | Headless provider - owns the `value`/selection state. Takes `value` + `onChange`. |
| `Toolbar` | Formatting buttons, heading/code-language selects, and the table picker.          |
| `Editor`  | The source `<textarea>` - Tab-to-indent, selection, caret restore.                |
| `Preview` | Renders a markdown string (its child) to themed components.                       |

`Toolbar` and `Editor` must be rendered inside `Control`; `Preview` works anywhere. Import each from its own entry point, `@gild-ui/react-markdown/Editor`, or all of them from `@gild-ui/react-markdown` - there is no `Markdown.*` namespace. Full prop references live in the [docs](https://gild-ui.soroush.design/react/markdown/).

## Customizing the look

Everything is styled through Gild UI's theme, and there are two levels to reach for - a shared theme for the whole look, and per-component slots for the markdown parts specifically.

### Customize the theme - restyle everything

`Preview` renders design-system components that read theme tokens, so your theme already governs how markdown looks. Build one with `createTheme` - palette, spacing, type scale, radii - and pass it to `ThemeProvider`; the markdown output changes along with the rest of your UI, no markdown-specific setup. See the [design system's theming guide](https://www.npmjs.com/package/@gild-ui/react) for the full token set.

```tsx
import { ThemeProvider } from '@gild-ui/react'
import { createTheme, lightTheme } from '@gild-ui/core/theme'

const theme = createTheme(lightTheme, {
  palette: {
    primary: {
      main: '#7C3AED',
      light: '#A78BFA',
      dark: '#5B21B6',
      contrastText: '#FFFFFF',
    },
  },
})

// <ThemeProvider theme={theme}> ... </ThemeProvider>
```

### Customize the components - target the markdown parts

For tweaks specific to the editor, toolbar, or preview, this package registers three themeable slots under `theme.components` - `MarkdownEditor`, `MarkdownPreview`, and `MarkdownToolbar`:

```tsx
const themes = defineThemes({ app: createTheme(lightTheme, {}) }, {
  MarkdownPreview: { styleOverrides: { root: { maxWidth: '72ch' } } },
  MarkdownToolbar: { styleOverrides: { root: { gap: 4 } } },
} satisfies ThemeComponents)
```

The overrides are fully typed - importing the package registers the slots on the theme automatically.

## Building your own parts

Need a custom control or a word count? `useMarkdownContext()` exposes the same value, selection, and `dispatch` the built-in parts use - call it from any component inside `Control`.

## Release notes

What changed in each version is on [the releases page](https://gild-ui.soroush.design/react/markdown/releases/) and in [`release-notes/`](https://github.com/soroush-tech/gild-ui/tree/main/packages/react-markdown/release-notes), one file per version, which the package ships too:
`node_modules/@gild-ui/react-markdown/release-notes/`.

## License

[MIT](./LICENSE) © [Soroush Tech](https://soroush.tech)
