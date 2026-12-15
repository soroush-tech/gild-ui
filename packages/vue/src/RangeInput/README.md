# RangeInput

A slider, as in `@gild-ui/react`: one value on a range, or two or more thumbs for a range of values. Each thumb is a visually hidden native `<input type="range">`, so the keys (the arrows, Page, Home and End), assistive technology and forms work as the platform's; the pointer drags a thumb, touch included. Marks, a value label, a vertical layout, and a track drawn, not drawn or inverted.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { RangeInput } from '@gild-ui/vue/RangeInput'

const price = ref([20, 80])
</script>

<template>
  <RangeInput
    v-model="price"
    :step="10"
    marks
    value-label="auto"
    :get-aria-label="(index) => (index === 0 ? 'Minimum price' : 'Maximum price')"
  />
</template>
```

Same props, slots (`root`, `rail`, `track`, `thumb`, `mark`, `markLabel`, `valueLabel`, `input`) and owner state as the [web's](../../../react/src/RangeInput/README.md); the markup is the web's for the same props.

## Vue

- `v-model` is the value (`modelValue`, `update:modelValue`): a number for one thumb, an array for more. `value` still works, and with neither it keeps its own from `defaultValue`.
- The web's `onChange` is the `change` emit, `(event, value, activeThumb)`, whose event's `target` is `{ value, name }` as a form library reads it; `onChangeCommitted` is the `changeCommitted` emit, `(event, value)`, on release and after every key.
- A mark's `label` and what `formatValueLabel` returns are Vue's nodes (a string, or what `h()` makes), where the web's are React nodes. `marks` alone is `true`: a mark at every step.
- `scale`, `getAriaLabel` and `getAriaValueText` are props, functions as on the web.
- The `aria-*` attributes go to every thumb's input, the `data-*` ones and `id` to the first; `class`, `style` and the style props of the space and the size go to the root, in camelCase.
- A thumb's place and the track follow a drag through live values (`useStyleValue` of the engine): a drag writes no rule.
- In a `FormControl` it reads the field state with `useFormControl`: the first thumb takes the id its `FormLabel` targets, each is named by the label (`aria-labelledby`) and described by the `FormHelperText` while each is rendered, and it takes `size`, `color`, `error` and `disabled`.
- The template ref is the component; `$el` is its root.
