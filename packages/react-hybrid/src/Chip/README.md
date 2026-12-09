# Chip

A compact tag, written once for the web and a phone: a label, an icon or an avatar, and, given `onClick`, a
button, and, given `onDelete`, a delete control named by `deleteLabel`. Its text is the theme's
`contrastText` on its colour, so its contrast is the theme's. Client component.

```tsx
import { Chip } from '@gild-ui/react-hybrid/Chip'

;<Chip label="Design" color="primary" onDelete={remove} deleteLabel="Remove" />
```

The props, slots (`root`, `body`, `label`, `icon`, `avatar`, `deleteIcon`) and owner state of the
[web's Chip](../../../react/src/Chip/README.md).

## On a phone

- The root is a row of views the size of its content (`alignSelf: 'flex-start'`, as the web's
  `inline-flex`), with the padding of its `size` and the colours of the web's: its colour's `main` filled, or
  a border and a text of its colour (`border.default` and `text.initial` for `'default'`); a `'text'` chip
  keeps the border, not drawn. A `pill` is a radius no chip reaches. Disabled, it is half opaque and takes no
  touch.
- The body is the platform's pressable, a button, when the chip has `onClick`, which a press calls, and a
  view when it has none.
- The label is a text on one line, cut at its end, in the chip's text colour, the font size of its `size`,
  the body font and the base line height: a phone's text takes them from the chip's scope, as the web's
  inherits them.
- The delete control is the platform's pressable, a button named by `deleteLabel`, its icon drawn in the
  chip's text colour at the size of its text; it is less opaque until a finger holds it (the web's hover).
  `onDelete` is called with the press event.
- **A phone has no Backspace or Delete on a chip**: its views report no keys. The control is how a chip is
  deleted, by a finger or a screen reader, which reaches it as a button of its own.
- The avatar is drawn a quarter of the text's size into the padding (`marginInlineStart`), as the web's
  `-0.25em`.
- `style`, `className` and the space props go to the root; `data-testid` (as `testID`) and `aria-*` go to the
  body. `className` and `data-*` but `data-testid` are accepted and ignored.
