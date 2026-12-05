# Preview

Renders a markdown **string** - the default slot - with every element drawn by a primitive of the design system:
headings, paragraphs, links, lists, GFM task-list checkboxes, tables, blockquotes, images, and
syntax-highlighted fenced code (`CodeBlock`). The markup is the one `Preview` of `@gild-ui/react-markdown`
renders for the same document.

Client component: it parses the source on every render, and has no state of its own.

## Props

| Prop         | Type               | Description                                                                                            |
| ------------ | ------------------ | ------------------------------------------------------------------------------------------------------ |
| default slot | `string`           | The markdown source to render (the `children` of the React component).                                 |
| `slotProps`  | `PreviewSlotProps` | Per-element prop overrides, merged over the defaults (caller wins).                                    |
| `style`      | `StyleOverride`    | An entry of `StyleSheet.create`, or a list of them, for the root. It wins over `slotProps.root.style`. |

The root takes `class`, `data-*` and `aria-*` as well: it is the one element the preview draws around
the document.

```vue
<Preview>{{ source }}</Preview>
```

## Customising elements

`slotProps` overrides the props of any mapped element, keyed by the markdown tag: `h1`-`h6`, `p`, `a`,
`strong`, `em`, `ul`, `ol`, `li`, `code`, `blockquote`, `img`, `hr`, `th`, `td`, `pre` (the fenced
`CodeBlock`), `input` (the task-list checkbox), and the table parts `table`, `thead`, `tbody`, `tr`. The
`root` key is the one slot a theme styles (`theme.components.MarkdownPreview`). There is no `mermaid` key: a
` ```mermaid ` fence is drawn as code.

```vue
<Preview
  :slot-props="{ p: { color: 'primary' }, h1: { variant: 'h2' }, a: { underline: 'always' } }"
>
  {{ source }}
</Preview>
```

## Notes

- GFM is on: tables, strikethrough, task lists, autolinks, footnotes.
- Every heading has the id GitHub gives its anchor.
- Raw HTML in the source is shown as text. A link or image with an address that is not `http`, `https`,
  `mailto`, `irc`, `ircs`, `xmpp` or relative has no `href` or `src`.
- The link, quote, image, task checkbox and table parts are drawn by this package until `@gild-ui/vue` has
  those components; they have their markup, and their `theme.components` keys (`Link`, `Quote`, `Image`,
  `Checkbox`, `Table`, `TableHead`, `TableRow`, `TableCell`, `TableContainer`).
