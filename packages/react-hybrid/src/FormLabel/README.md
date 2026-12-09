# FormLabel

The label of a field, written once for the web and a phone. Client component.

```tsx
import { FormControl } from '@gild-ui/react-hybrid/FormControl'
import { FormLabel } from '@gild-ui/react-hybrid/FormLabel'
import { TextInput } from '@gild-ui/react-hybrid/TextInput'

;<FormControl id="email" required>
  <FormLabel>Email</FormLabel>
  <TextInput />
</FormControl>
```

The props, slots (`root`) and owner state of the [web's FormLabel](../../../react/src/FormLabel/README.md):
inside a [`FormControl`](../FormControl/README.md) it takes the field's label id, labels its control, ends in
` *` when the field is `required`, and takes the field's `textColor` (then the form's). A `Typography`
(`body2`) with all of its props.

## On a phone

- It is a text above its control, with the field's label id as its `id`. A phone has no `<label for>`:
  `htmlFor` is accepted and not used. While it is rendered it gives its field its id and, when it is plain
  text, its text, which the control's screen reader reads as the control's name.
- A press on it does not move the focus to its control, as a press on a web label does.
- A text is a line of its own already: the web's `display: block` is the web's alone; the room under it is
  the same.
- `aria-*`, `data-testid`, `className` and `data-*`: as for [Typography](../Typography/README.md).
