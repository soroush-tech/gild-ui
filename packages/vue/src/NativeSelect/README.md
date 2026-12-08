# NativeSelect

A styled native `<select>`, as in `@gild-ui/react`: its `options` as `<option>`s, a dropdown icon, and the field state of the `FormControl` and `Form` around it. Being native, it is keyboard-operable, read by the screen reader and rendered on a server as it is. Not the recommended select: use `Select` for a list of your own.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { NativeSelect } from '@gild-ui/vue/NativeSelect'

const platform = ref<string | number>()
const options = [
  { label: 'Web', value: 'web' },
  { label: 'Android', value: 'android' },
  { label: 'iOS', value: 'ios' },
]
</script>

<template>
  <NativeSelect
    v-model="platform"
    :options="options"
    variant="outlined"
    placeholder="Pick a platform"
  />
</template>
```

Same props, slots (`root`, `select`, `icon`) and owner state as the [web's](../../../react/src/NativeSelect/README.md); the markup is the web's for the same props.

## Vue

- `v-model` is the chosen option's value (`modelValue`, `update:modelValue`), a number staying a number; `value` still works, and with neither it keeps its own from `defaultValue` (or the `placeholder`).
- The web's `onChange` is the `change` emit, with the chosen option's original value.
- The chosen option is marked `selected`, as the web's server marks it; the `<select>` has no value attribute of its own.
- `selectProps` takes the attributes of the native `<select>` in Vue's form (`autofocus`, `class`, `aria-describedby`); a top-level `aria-*` or `data-*` attribute wins over the same one there. `iconProps` takes the props of the `Icon`, `class` among them.
- The `data-*` and `aria-*` attributes and `id` go to the `<select>`, as on the web; `class`, `style` and the style props of the space and the width go to the frame, in camelCase.
- `disabled`, `error`, `fullWidth` and `required` are booleans: `<NativeSelect disabled>` is `true`.
- In a `FormControl` (and a `Form`) it reads the field state with `useFormControl`: the id its `FormLabel` targets, `size`, `color`, `textColor`, `error`, `disabled`, `required` and `fullWidth`, an own prop winning; `aria-describedby` names the `FormHelperText` while one is rendered.
- The template ref is the component; `$el` is its frame.
