# Preview

Renders a markdown **string** as native views and texts: headings, paragraphs, emphasis, lists, task
lists, links, blockquotes, tables, images and highlighted fenced code (`CodeBlock`), with the primitives
of `@gild-ui/react-native` and the tokens of the theme.

## Props

| Prop        | Type               | Description                                                                                            |
| ----------- | ------------------ | ------------------------------------------------------------------------------------------------------ |
| `children`  | `string`           | The markdown source to render.                                                                         |
| `slotProps` | `PreviewSlotProps` | Per-element prop overrides, merged over the defaults (caller wins).                                    |
| `style`     | `StyleOverride`    | An entry of `StyleSheet.create`, or a list of them, for the root. It wins over `slotProps.root.style`. |
| `className` | `string`           | Accepted and not used: a phone has no class names.                                                     |

The root takes the component's `aria-*` and `data-*` too (`data-testid` is its `testID`).

```tsx
<Preview>{'# Title\n\nSome **bold** text.'}</Preview>
```

## React Native

- A block (a paragraph, a list, a table) is a `View` of its blocks; the inline content of a block is one
  `Typography` with the rest nested in it, because a `Text` holds only text.
- Links open through `Linking` and are underlined (`underline="none"` removes it); an unsafe address is
  not opened. Images are `Image` as wide as their column, with the ratio of the picture once read.
- Tables are rows of views; the alignment of a column is the `align` of its cells; the header text is
  `primary`. A list item is a row of a marker and a column; a task shows a checkbox glyph with the role
  `checkbox`, checked and disabled.
- Code is set in `Menlo` (iOS) or `monospace`, coloured by the tokens of `theme.syntax`.

## Customising elements

`slotProps` overrides the props of any mapped element, keyed by the markdown tag: `h1`-`h6`, `p`, `a`,
`strong`, `em`, `ul`, `ol`, `li`, `code`, `blockquote`, `img`, `hr`, `th`, `td`, `pre`, `input`, `table`,
`thead`, `tbody`, `tr`. The `root` key is the one slot a theme styles (`theme.components.MarkdownPreview`).
There is no `mermaid` key: a ` ```mermaid ` fence is drawn as code. The value of `img` is `{ alt }`, and
of `a` the props of `Typography` and `underline`.

## Notes

- GFM is on: tables, strikethrough, task lists, autolinks, footnotes.
- Raw HTML in the source is shown as text. A line of the source is a space; two spaces and a newline are
  a line break.
- `theme.components` keys of the parts this package draws itself: `Link`, `Quote`, `Image`,
  `TableContainer`, `Table`, `TableHead`, `TableRow`, `TableCell`.
