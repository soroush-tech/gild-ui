# Switch

A switch, as in `@gild-ui/react`: a `<label>` around a hidden `<input type="checkbox" role="switch">`, a track with its thumb, and its label. It toggles on a click, on Space and on Enter. Its variant is `outside` (the thumb over a thinner track) or `inside` (the thumb in the track), the theme's `switchVariant` by default; its `shape` is `pill` (a pill and a circle) or `rounded` (the theme's radius, kept under half of each side); `marked` draws a check and a cross, in the thumb outside and on the track inside. Inside a [`FormControl`](../FormControl/README.md) it takes the field's `id`, `disabled`, `required`, `size`, `color` and `textColor`, and is described by the field's [`FormHelperText`](../FormHelperText/README.md) while one is rendered. **Server-renderable.**

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Switch } from '@gild-ui/vue/Switch'

const wifi = ref(true)
</script>

<template>
  <Switch v-model="wifi" color="primary" marked>Wi-Fi</Switch>
</template>
```

Same props, slots (`root`, `input`, `track`, `thumb`, `label`) and owner state as the [web's](../../../react/src/Switch/README.md); the markup is the web's for the same props and field.

## Vue

- `v-model` holds the checked state (`modelValue`, `update:modelValue` with the new state); it wins over `checked`. With neither, the switch keeps its own state, from `defaultChecked`.
- A switch the app controls (`checked` or `v-model`) stays as the app says: after a click the input is set back to it until the app changes it, as a controlled input of the web.
- The `change` emit is the web's `onChange`: the input's event, on each toggle. Enter clicks the input after the app's own `@keydown`.
- The label is the default slot; `icon` and `checkedIcon` are slots, drawn in the thumb.
- `class`, the space props and `style` go on the root (the `<label>`); `data-*`, `aria-*` and the listeners on the input, the element with the role.
