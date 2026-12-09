# Form

A `form` that gives every field in it its defaults, as in `@gild-ui/react`: `size`, `color`, `textColor`, `disabled` and `fullWidth`, the lowest priority in the chain (a `FormControl` and a field's own props win). **Server-renderable.**

```vue
<script setup lang="ts">
import { Form } from '@gild-ui/vue/Form'
import { TextInput } from '@gild-ui/vue/TextInput'
import { Button } from '@gild-ui/vue/Button'
</script>

<template>
  <Form size="sm" novalidate @submit.prevent="save">
    <TextInput name="email" />
    <Button type="submit">Save</Button>
  </Form>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/Form/README.md); the markup is the web's for the same props.

## Vue

- The fields are the default slot.
- `onSubmit` is the `submit` listener of the element: `@submit`, with Vue's modifiers (`@submit.prevent`).
- The defaults reach the fields through `provide` and `inject` under `FormContext` (the web's context), a computed value. The fields that read it (`FormControl`, `FormLabel`, `FormHelperText`) come with their own components.
- `noValidate` (`:no-validate="true"`), the web's name, is `novalidate`, which it takes too. The other attributes of a `form` (`id`, `action`, ...), `class`, `aria-*` and `data-*` go on the element, with `style`.
