# CodeBlock

A fenced-code surface: a horizontally scrollable, syntax-highlighted block with a copy-to-clipboard button
that stays at the top right while the block is in view. It is what `Preview` draws a ` ``` ` fence with, and
works alone.

Client component: the copy button keeps its "copied" state for two seconds.

## Props

It takes the props of `View`, and:

| Prop         | Type                             | Description                                                                         |
| ------------ | -------------------------------- | ----------------------------------------------------------------------------------- |
| default slot | `VNodeChild`                     | The code: a text, or the highlighted markup (`<span class="hljs-keyword">`).        |
| `slotProps`  | `SlotProps<'root' \| 'surface'>` | `style`, `className`, `data-*` and `aria-*` of the wrapper and of the code surface. |

## The theme

The colours come from `theme.syntax`, which a theme must have: merge `syntaxDark` or `syntaxLight`, or
your own. `theme.components.CodeBlock` styles the slots `root` and `surface`.

```ts
import { baseTheme, createTheme } from '@gild-ui/core/theme'
import { syntaxDark } from '@gild-ui/vue-markdown/CodeBlock'

export const dark = createTheme(baseTheme, {
  name: 'dark',
  colorScheme: 'dark',
  syntax: syntaxDark,
})
```

The button writes to `navigator.clipboard`; where there is none (an insecure context) it does nothing.
