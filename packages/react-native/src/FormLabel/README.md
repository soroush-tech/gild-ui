# FormLabel

The label of a field, as in `@gild-ui/react`: inside a [`FormControl`](../FormControl/README.md) it takes the field's label id, ends in ` *` when the field is `required`, and takes the field's `textColor` (then the form's). It is the phone's `Typography` (`body2`), a platform `Text`, above its control. **Client component.**

```tsx
import { FormControl } from '@gild-ui/react-native/FormControl'
import { FormLabel } from '@gild-ui/react-native/FormLabel'
import { TextInput } from '@gild-ui/react-native/TextInput'

;<FormControl id="email" required>
  <FormLabel>Email</FormLabel>
  <TextInput />
</FormControl>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/FormLabel/README.md). This is its own implementation of the same props.

## React Native

- **Decision: named by id.** A phone has no `<label for>`: the label renders the field's label id as its `id` (the platform's `nativeID`), and while it is rendered gives its `FormControl` that id, which a control reads as `useFormControl().labelId` and names itself by with `aria-labelledby`. `htmlFor` is accepted and not used.
- A `Text` is a line of its own: the web's `display: block` is not written; the room under it is the web's.
- Its own `id`, `required` and `color` win over the field's.
- `className` and `data-*` are accepted and ignored, `data-testid` is `testID`.
