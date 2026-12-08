# Checkbox

A checkbox, as in `@gild-ui/react`: a `<label>` around a hidden `<input type="checkbox">`, the icon of its state (unchecked, checked or indeterminate) and its label. Clicking the icon or the label toggles it. Inside a [`FormControl`](../FormControl/README.md) it takes the field's `id`, `disabled`, `required`, `size`, `fullWidth`, `color` and `textColor`, and is described by the field's [`FormHelperText`](../FormHelperText/README.md) while one is rendered. **Server-renderable.**

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Checkbox } from '@gild-ui/vue/Checkbox'

const accepted = ref(false)
</script>

<template>
  <Checkbox v-model="accepted" color="primary">I accept the terms</Checkbox>
</template>
```

Same props, slots (`root`, `input`, `icon`, `label`) and owner state as the [web's](../../../react/src/Checkbox/README.md); the markup is the web's for the same props and field.

## Vue

- `v-model` holds the checked state (`modelValue`, `update:modelValue` with the new state); it wins over `checked`. With neither, the checkbox keeps its own state, from `defaultChecked`.
- A checkbox the app controls (`checked` or `v-model`) stays as the app says: after a click the input is set back to it until the app changes it, as a controlled input of the web.
- The `change` emit is the web's `onChange`: the input's event, on each toggle.
- The label is the default slot; `icon` and `checkedIcon` are slots. The indeterminate state is set on the input as a property, as the web does.
- `class`, the space props and `style` go on the root (the `<label>`); `data-*`, `aria-*` and the listeners (`@focus`, `@blur`, ...) on the input, the element with the role.
