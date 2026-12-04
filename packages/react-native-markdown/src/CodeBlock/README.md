# CodeBlock

A fenced-code surface: the code in the monospace font of the platform, in a surface that scrolls sideways,
coloured by the tokens of `theme.syntax`. It is what `Preview` draws a ` ``` ` fence with, and works alone.

## Props

It takes the props of `View`, and:

| Prop        | Type                             | Description                                                       |
| ----------- | -------------------------------- | ----------------------------------------------------------------- |
| `children`  | `ReactNode`                      | The code: a string, or texts (the tokens of a highlighted block). |
| `slotProps` | `SlotProps<'root' \| 'surface'>` | `style` and `aria-*` of the wrapper and of the code surface.      |

## The theme

The colours come from `theme.syntax`, which a theme must have: merge `syntaxDark` or `syntaxLight`, or
your own. `theme.components.CodeBlock` styles the slots `root` and `surface`.

## React Native

- The font is `Menlo` on iOS and `monospace` on Android: a phone takes a font name, so `theme.syntax.font`,
  a stack of the web, is not used.
- There is no copy button: React Native has no clipboard of its own. `className` and `data-*` are accepted
  and not used.
