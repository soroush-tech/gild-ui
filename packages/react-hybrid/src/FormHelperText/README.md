# FormHelperText

The helper or error text of a field, written once for the web and a phone. Client component.

```tsx
import { FormControl } from '@gild-ui/react-hybrid/FormControl'
import { FormHelperText } from '@gild-ui/react-hybrid/FormHelperText'
import { TextInput } from '@gild-ui/react-hybrid/TextInput'

;<FormControl id="email" error={isInvalid}>
  <TextInput />
  <FormHelperText>Enter a valid e-mail address.</FormHelperText>
</FormControl>
```

The props, slots (`root`) and owner state of the
[web's FormHelperText](../../../react/src/FormHelperText/README.md): inside a
[`FormControl`](../FormControl/README.md) it takes the field's helper id, so the control is described by it
while it is rendered, and the field's `error`, which draws it in the error color and announces it
(`role="alert"`). Otherwise it is in its own `color`, the field's or the form's `textColor`, or secondary. A
`Typography` (`caption`) with all of its props.

## On a phone

- It is a text with the field's helper id as its `id`; `role="alert"` makes the screen reader announce an
  error.
- A phone has no `aria-describedby`: while it is rendered, when it is plain text, it gives its field its
  text, which the control's screen reader reads as the control's hint.
- `aria-*`, `data-testid`, `className` and `data-*`: as for [Typography](../Typography/README.md).
