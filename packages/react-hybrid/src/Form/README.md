# Form

Groups its fields and their submit, written once for the web and a phone. Client component.

```tsx
import { Form } from '@gild-ui/react-hybrid/Form'
import { FormControl } from '@gild-ui/react-hybrid/FormControl'
import { FormLabel } from '@gild-ui/react-hybrid/FormLabel'
import { TextInput } from '@gild-ui/react-hybrid/TextInput'

;<Form size="sm" onSubmit={save}>
  <FormControl>
    <FormLabel>Email</FormLabel>
    <TextInput type="email" />
  </FormControl>
</Form>
```

The props, slots (`root`), owner state and `FormContext` of the [web's Form](../../../react/src/Form/README.md):
it gives every field in it its defaults (`size`, `color`, `textColor`, `disabled`, `fullWidth`), the lowest
priority of the chain (a `FormControl` and a field's own props win). A field of this package reads only a
`Form` of this package.

## On a phone

- A phone has no form element and no submit event: the form is a view with `role="form"` that gives the
  controls in it their submit. A submit button in it calls `onSubmit` when it is pressed, as a button whose
  type is `submit` does on the web; one whose `type` is `'button'` or `'reset'` does not.
- `onSubmit` gets the press of the button in place of the web's submit event; there is no default to
  prevent.
- The return key of a field does not submit the form, as in `@gild-ui/react-native`.
- `noValidate` is accepted and not used: a phone has no browser validation.
- `id` is the view's `id`; `data-testid` is `testID`. `className` and the other `data-*` are accepted and
  ignored.
