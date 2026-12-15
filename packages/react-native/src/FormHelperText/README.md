# FormHelperText

The helper or error text of a field, as in `@gild-ui/react`: inside a [`FormControl`](../FormControl/README.md) it takes the field's helper id, so the control is described by it (`useFormControl()['aria-describedby']`) while it is rendered, and the field's `error` - then it is in the error color and announced (`role="alert"`). Otherwise it is in its own `color`, the field's or the form's `textColor`, or secondary. **Client component.**

```tsx
import { FormControl } from '@gild-ui/react-native/FormControl'
import { FormHelperText } from '@gild-ui/react-native/FormHelperText'
import { TextInput } from '@gild-ui/react-native/TextInput'

;<FormControl id="email" error={invalid}>
  <TextInput />
  <FormHelperText>Enter a valid e-mail address.</FormHelperText>
</FormControl>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/FormHelperText/README.md): this is the web's source, compiled for a phone.

## React Native

- The text is the phone's `Typography` (`caption`), a platform `Text`; its `id` is the platform's `nativeID`, and `role="alert"` makes the screen reader announce an error.
- `className` and `data-*` are accepted and ignored, `data-testid` is `testID`.
