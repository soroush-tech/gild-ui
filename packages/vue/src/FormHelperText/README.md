# FormHelperText

The helper or error text of a field, as in `@gild-ui/react`: inside a [`FormControl`](../FormControl/README.md) it takes the field's helper id, so the control points `aria-describedby` at it while it is rendered, and the field's `error` - then it is in the error color and announced (`role="alert"`). Otherwise it is in its own `color`, the field's or the form's `textColor`, or secondary. It is a `Typography` (`caption`, a `<p>`). **Server-renderable.**

```vue
<script setup lang="ts">
import { FormControl } from '@gild-ui/vue/FormControl'
import { FormHelperText } from '@gild-ui/vue/FormHelperText'
import { TextInput } from '@gild-ui/vue/TextInput'
</script>

<template>
  <FormControl id="email" :error="invalid">
    <TextInput />
    <FormHelperText>Enter a valid e-mail address.</FormHelperText>
  </FormControl>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/FormHelperText/README.md); the markup is the web's for the same props and field.

## Vue

- The text is the default slot.
- It tells its `FormControl` it is rendered (`setHasHelperText`) from its setup until it unmounts: a field reads `aria-describedby` from `useFormControl()` only then.
- Its own `error`, `id`, `role` and `color` win over the field's; an error always has the error color and `role="alert"`.
- All of Typography's props, `class`, `data-*` and `aria-*` go to the text, with `style`.
