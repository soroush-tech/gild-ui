# TextInput

A text field with the variants of the theme, as in `@gild-ui/react`: `variant`, `color`, `textColor`, `size`, `error`, `disabled`, `fullWidth`, `multiline`, `rows`, `type`, and inside a `FormControl` it takes the field state. Slots `root` and `input`. **Client component.**

```tsx
import { TextInput } from '@gild-ui/react-native/TextInput'

;<TextInput
  variant="outlined"
  placeholder="Name"
  value={name}
  onChange={(e) => setName(e.target.value)}
/>
```

This is its own implementation of the same props: a `View` (the border, the background, the focus color) around the platform `TextInput`.

## React Native

- `onChange` gets an event with `target.value`.
- `type` sets the keyboard (`email`, `number`, `tel`, `url`) and hides a `password`.
- `disabled` and `readOnly` make it not editable; `rows` over one, or `multiline`, make it multiline.
- The border takes the focus color while the field has the focus.
- `data-testid` (its `testID`) and the `aria-*` attributes go to the platform `TextInput`, the field the user types in, as on the web; `slotProps.root` puts one on the `View` around it.
- Accepted and not used: `className`, `classes`, `components`, `inputComponent`, `inputSize`, `resize`, `minRows`, `maxRows`, `name`, `required`.
- In a `FormControl` it reads the field state through the web's `useFormControl`. A phone has no `<label for>`: the field takes `aria-labelledby` of its `FormLabel` and `aria-describedby` of its `FormHelperText` while each is rendered, so the screen reader links them; an own `aria-labelledby` or `aria-describedby` wins.
