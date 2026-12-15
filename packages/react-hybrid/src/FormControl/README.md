# FormControl

Groups a label, a control and a helper text into one field and gives them its state, written once for the
web and a phone. Client component.

```tsx
import { FormControl } from '@gild-ui/react-hybrid/FormControl'
import { FormHelperText } from '@gild-ui/react-hybrid/FormHelperText'
import { FormLabel } from '@gild-ui/react-hybrid/FormLabel'
import { TextInput } from '@gild-ui/react-hybrid/TextInput'

;<FormControl id="email" required fullWidth>
  <FormLabel>Email</FormLabel>
  <TextInput variant="outlined" placeholder="me@example.com" />
  <FormHelperText>We never share it.</FormHelperText>
</FormControl>
```

The props, slots (`root`), owner state, `FormControlContext` and `useFormControl` of the
[web's FormControl](../../../react/src/FormControl/README.md): `id`, `error`, `disabled`, `required`, `size`,
`fullWidth`, `color` and `textColor`, resolved **explicit prop -> FormControl -> Form -> default**. It works
on its own or inside a [`Form`](../Form/README.md) of this package.

## On a phone

- The root is a column of the platform's view; each control keeps its own width unless the field is
  `fullWidth`.
- A phone has no `<label for>` and no `aria-describedby`. While a `FormLabel` and a `FormHelperText` are
  rendered, the field keeps their texts (when they are plain text) besides their ids, and a control gives
  them to its screen reader: the label's as its name, the helper's as its hint. `@gild-ui/react-native`
  linked them by `aria-labelledby` and `aria-describedby` alone, which iOS does not read.
- The style props, `aria-*`, `data-testid`, `className` and `data-*`: as for [View](../View/README.md).
