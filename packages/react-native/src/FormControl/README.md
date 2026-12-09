# FormControl

Groups a label, a control and a helper text into one field and gives them its state through React context, as in `@gild-ui/react`: `id`, `error`, `disabled`, `required`, `size`, `fullWidth`, `color` and `textColor`. It works on its own or inside a [`Form`](../Form/README.md); the state of a field resolves **explicit prop -> FormControl -> Form -> default**. **Client component.**

```tsx
import { FormControl } from '@gild-ui/react-native/FormControl'
import { TextInput } from '@gild-ui/react-native/TextInput'

;<FormControl id="email" required fullWidth>
  <TextInput variant="outlined" placeholder="me@example.com" />
</FormControl>
```

Same props, slot (`root`), owner state, context and `useFormControl` as the [web's](../../../react/src/FormControl/README.md): this is the web's source, compiled for a phone.

## React Native

- The root is the phone's `Flex`, a column of the platform `View`; each control keeps its own width unless the field is `fullWidth`.
- `useFormControl(overrides)` is the web's hook: a field reads the merged state, `aria-describedby` while a helper text is rendered and `labelId` while a label is. `TextInput` reads it already.
- The ids link a label and a helper text to the control as on the web; on a phone the screen reader reads them through the accessibility props of each control.
- `className` and `data-*` are accepted and ignored, `data-testid` is `testID`.
