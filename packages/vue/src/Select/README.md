# Select

The select to use for every dropdown choice, as in `@gild-ui/react`: a `role="combobox"` trigger and a teleported `role="listbox"` placed under it, its options the [`MenuItem`](../MenuItem/README.md)s of the default slot. It chooses one value, or several with `multiple`, takes the field state of the `FormControl` and `Form` around it, and with `native` renders a [`NativeSelect`](../NativeSelect/README.md), the platform's own picker.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Select } from '@gild-ui/vue/Select'
import { MenuItem } from '@gild-ui/vue/MenuItem'

const platform = ref<string | number | Array<string | number>>('')
</script>

<template>
  <Select v-model="platform" variant="outlined" placeholder="Pick a platform">
    <MenuItem value="web">Web</MenuItem>
    <MenuItem value="android">Android</MenuItem>
    <MenuItem value="ios">iOS</MenuItem>
  </Select>
</template>
```

Same props, slots (`root`, `value`, `valueArea`, `valueGhost`, `listbox`) and owner state as the [web's](../../../react/src/Select/README.md); the markup is the web's for the same props, the open list included. The keys are the web's: Space and Enter open the list or choose the highlighted row, ArrowDown and ArrowUp open it or move the highlight past disabled rows, Home and End go to its ends, Escape closes it.

## Vue

- `v-model` is the value (`modelValue`, `update:modelValue`): one option's value, or a list with `multiple`. `value` still works, and with neither the select keeps its own, from `defaultValue`.
- `v-model:open` is the open state of the list (`open`, `update:open`); without it the select keeps its own, from `defaultOpen`.
- The web's `onChange` is the `change` emit, with the next value; `onOpen` and `onClose` are the `open` and `close` emits, sent when the list asks to open or close.
- The web's `renderValue` is the scoped slot of that name, given `{ value }`: what the trigger shows in place of the chosen labels.
- The options are the `MenuItem`s of the default slot that have a `value`; a row's own `color` and `textColor` win over the select's. A `v-for` (a fragment) is read through, and so is a `v-if` left empty; anything else in the slot is rendered in the list as it is.
- On the `native` path an option's label is its text, as a `<select>` shows it.
- `class`, `style`, the style props of the space and the width (in camelCase) and the `data-*` and `aria-*` attributes go to the trigger; on the `native` path the `data-*` and `aria-*` go to the `<select>` and the rest to its frame, as on the web.
- `native`, `multiple`, `autoWidth`, `open`, `defaultOpen`, `disabled`, `error`, `fullWidth` and `required` are booleans: `<Select multiple>` is `true`.
- In a `FormControl` it reads the field state with `useFormControl`: its `FormLabel` names the trigger (`aria-labelledby`, unless `labelId` is given), its `FormHelperText` describes it, and `size`, `color`, `textColor`, `error`, `disabled`, `required` and `fullWidth` apply, an own prop winning.
