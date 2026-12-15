# TextInput

A text field in the variants of the theme, written once for the web and a phone. Client component.

```tsx
import { TextInput } from '@gild-ui/react-hybrid/TextInput'

;<TextInput
  variant="outlined"
  placeholder="Name"
  value={name}
  onChange={(event) => setName(event.target.value)}
/>
```

The props, slots (`root`, `input`) and owner state of the
[web's TextInput](../../../react/src/TextInput/README.md): a frame (the border, the ground, the focus look)
around the field the user types in. Inside a [`FormControl`](../FormControl/README.md) it takes the field's
state, and inside a [`Form`](../Form/README.md) its defaults. `style`, `className` and the style props go to
the frame; `id`, `aria-*` and `data-*` to the field; `slotProps.root` puts one on the frame.

## On a phone

- The frame is the platform's view and the field its text input. `onChange` gets an event with
  `target.value`; `value` is a string.
- `type` sets the keyboard (`email`, `number`, `tel`, `url`) and hides a `password`. `disabled` and
  `readOnly` make it not editable.
- `multiline`, `rows` over one and `resize` make a field of many lines (`rows` its number of lines), which
  grows with its text by itself: `minRows` and `maxRows` are the web's alone.
- The border takes the field's color (`main`) while the field has the focus, as `:focus-within` does on the
  web; the error's border stays. A phone has no keyboard ring.
- The value is drawn in the field's color (its `textColor`, else the accent color's `main`), and the
  placeholder at half of it.
- `autoComplete` passes when a phone knows the hint (`email`, `current-password`, `off`, ...); any other
  (`on`) is left out.
- A phone has no `<label for>` and no `aria-describedby`: in a `FormControl` its screen reader names the
  field by its `FormLabel`'s text (and, on Android, its id) and reads its `FormHelperText`'s text as a hint.
  An own `aria-label` or `aria-labelledby` wins.
- `inputComponent`, `components.Input` and `components.Root` are rendered as on the web, given the props of a
  phone's text input and view.
- Accepted and not used: `name`, `required`, `inputSize`, `className` and `classes`. `data-testid` is
  `testID`.
- The `text` variant has the ground of the theme's fields, as on the web: `@gild-ui/react-native` left it
  transparent. The disabled frame is faded; the web's also takes no pointer and shows the not-allowed cursor.
