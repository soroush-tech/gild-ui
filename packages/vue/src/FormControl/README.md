# FormControl

Groups a label, a control and a helper text into one field and gives them its state, as in `@gild-ui/react`: `id`, `error`, `disabled`, `required`, `size`, `fullWidth`, `color` and `textColor`. It works on its own or inside a [`Form`](../Form/README.md); the state of a field resolves **explicit prop -> FormControl -> Form -> default**, and `error` and `required` are never read from a `Form`. **Server-renderable.**

```vue
<script setup lang="ts">
import { FormControl } from '@gild-ui/vue/FormControl'
import { TextInput } from '@gild-ui/vue/TextInput'
</script>

<template>
  <FormControl id="email" required full-width>
    <TextInput variant="outlined" placeholder="me@example.com" />
  </FormControl>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/FormControl/README.md); the markup is the web's for the same props.

## Vue

- The label, the control and the helper text are the default slot, in a column: each keeps its own width unless the field is `fullWidth`.
- The state reaches the fields through `provide` and `inject` under `FormControlContext` (an `InjectionKey`), a computed value with the web's fields: the ids (`id`, `helperId = <id>-helper`, `labelId = <id>-label`), the state, and the setters a `FormLabel` and a `FormHelperText` call to say they are rendered (`setLabelId`, `setHasHelperText`).
- `useFormControl(overrides)` is the web's hook as a composable: call it in `setup` with a field's own props (a getter, a ref or an object); it returns a computed `ResolvedFormControl` - the merged state, `aria-describedby` while a helper text is rendered, and `labelId` while a label is.
- Without `id`, it makes one with Vue's `useId()`.
- All of View's props go to the root (`m`, `p`, `class`, `data-*`, ...) with `style`, but `color`, which is the field's accent. `id` is the field's: it goes to the control, not to the root.
- The fields that read it on the web (`TextInput`, `Checkbox`, `FormLabel`, `FormHelperText`, ...) read it here with their own components.
