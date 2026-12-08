# TextInput

A text field with the variants of the theme, as in `@gild-ui/react`: `variant`, `color`, `textColor`, `size`, `error`, `disabled`, `fullWidth`, `multiline`, `rows`, `resize`, `type`, and inside a `FormControl` it takes the field state. Slots `root` and `input`.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { TextInput } from '@gild-ui/vue/TextInput'

const name = ref('')
</script>

<template>
  <TextInput v-model="name" variant="outlined" placeholder="Name" />
</template>
```

Same props, slots and owner state as the [web's](../../../react/src/TextInput/README.md); the markup is the web's for the same props.

## Vue

- `v-model` is `modelValue` and `update:modelValue` (the text). `value` still works, with the `change` listener.
- `onChange` is the `change` emit. It fires on every edit, as the `onChange` of the web does (the `input` event of the element), not on blur as the native `change` event does.
- `inputProps` takes the attributes of the native element in Vue's form (`onFocus`, `maxlength`, `aria-describedby`), and `components` and `inputComponent` take a tag or a Vue component.
- `class` is the class of the root, with `classes.root`; `classes.input` and `slotProps.input` are the input's.
- The `data-*` and `aria-*` attributes go to the input, as on the web; `slotProps.root` puts one on the root.
- The style props of the space and the width are attributes on the root, in camelCase.
- In a `FormControl` (and a `Form`) it reads the field state with `useFormControl`, as the web reads its context: the id, `error`, `disabled`, `required`, `size`, `fullWidth` and the colors, an own prop winning, and `aria-describedby` names the `FormHelperText` while one is rendered.
