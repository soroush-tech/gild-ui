# Radio

A radio, as in `@gild-ui/react`: a `<label>` around a hidden `<input type="radio">`, the icon of its state and its label. Radios of one `name` are a group: the browser keeps it to one choice and moves through it with the arrow keys. Inside a [`FormControl`](../FormControl/README.md) it takes the field's `id`, `disabled`, `required`, `size`, `color` and `textColor`, and is described by the field's [`FormHelperText`](../FormHelperText/README.md) while one is rendered. **Server-renderable.**

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Radio } from '@gild-ui/vue/Radio'

const fruit = ref('apple')
</script>

<template>
  <Radio v-model="fruit" name="fruit" value="apple">Apple</Radio>
  <Radio v-model="fruit" name="fruit" value="pear">Pear</Radio>
</template>
```

Same props, slots (`root`, `input`, `icon`, `label`) and owner state as the [web's](../../../react/src/Radio/README.md); the markup is the web's for the same props and field. `@gild-ui/react` has no radio group component, and neither has this package: a group is the radios of one `name`.

## Vue

- `v-model` on each radio of a group holds the group's value: the radio whose `value` it is, is checked, and choosing one emits `update:modelValue` with its `value`. `checked` wins over it. With neither, the browser's own state decides.
- A radio the app controls stays as the app says: after a click the input is set back to it until the app changes it, as a controlled input of the web.
- The `change` emit is the web's `onChange`: the input's event, when the radio is chosen.
- The label is the default slot; `icon` and `checkedIcon` are slots.
- `inputProps` takes the attributes of the `<input>` in Vue's form (`tabindex`, `class`, ...); the top-level props, `data-*` and `aria-*` win over them.
- `class`, the space props and `style` go on the root (the `<label>`); `data-*`, `aria-*` and the listeners on the input, the element with the role.
