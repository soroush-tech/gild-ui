# FormLabel

The `<label>` of a field, as in `@gild-ui/react`: inside a [`FormControl`](../FormControl/README.md) it names the field's control (`for`), takes the field's label id, ends in ` *` when the field is `required`, and takes the field's `textColor` (then the form's). It is a `Typography` (`body2`), on its own line above its control. **Server-renderable.**

```vue
<script setup lang="ts">
import { FormControl } from '@gild-ui/vue/FormControl'
import { FormLabel } from '@gild-ui/vue/FormLabel'
import { TextInput } from '@gild-ui/vue/TextInput'
</script>

<template>
  <FormControl id="email" required>
    <FormLabel>Email</FormLabel>
    <TextInput />
  </FormControl>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/FormLabel/README.md); the markup is the web's for the same props and field.

## Vue

- The label is the default slot.
- `htmlFor`, the web's name, is the label's `for`, which it takes too; either wins over the field's id. Its own `id`, `required` and `color` win over the field's.
- While it is rendered it gives its `FormControl` its id (`setLabelId`), so a group control (a radio group, a rating) names itself by it through `useFormControl().value.labelId`.
- All of Typography's props, `class`, `data-*` and `aria-*` go to the label, with `style`.
