# Form

Groups its fields and their submit, as in `@gild-ui/react`: it gives every field in it its defaults (`size`, `color`, `textColor`, `disabled`, `fullWidth`, through `FormContext`), the lowest priority in the chain (a `FormControl` and a field's own props win). **Client component.**

```tsx
import { Form } from '@gild-ui/react-native/Form'
import { TextInput } from '@gild-ui/react-native/TextInput'
import { Button } from '@gild-ui/react-native/Button'

;<Form size="sm" onSubmit={save}>
  <TextInput name="email" />
  <Button>Save</Button>
</Form>
```

This is its own implementation of the same props.

## React Native

- React Native has no form element and no submit event. The form is a `View` with `role="form"` that groups its fields, and their submit: a `Button` in it calls `onSubmit` when it is pressed, unless its `type` is `'button'` or `'reset'` - as a button in a form submits it on the web, where a button's type is `submit` unless it says otherwise. A `Button` with `href` opens its link and does not submit.
- `onSubmit` gets the press of the button, in place of the web's submit event; there is no default to prevent. The return key of a field does not submit it.
- `noValidate` is accepted and not used: a phone has no browser validation. `id` is the view's `id`; `className` and `data-*` are accepted and ignored, `data-testid` is `testID`.
