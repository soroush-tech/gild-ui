# Rating

A rating, as in `@gild-ui/react`: a row of icons the user sets, or, `readOnly`, shows. A group of visually hidden native radios, so the keys (Tab to the rating, the arrows to change it), assistive technology and forms work as the platform's; hovering previews the value, and pressing the chosen item clears it. Halves and finer steps with `precision`.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Rating } from '@gild-ui/vue/Rating'

const score = ref<number | null>(3)
</script>

<template>
  <Rating v-model="score" :precision="0.5" empty-label-text="No rating" />
</template>
```

Same props, slots (`root`, `item`, `icon`, `decimal`, `input`, `text`, `emptyLabel`) and owner state as the [web's](../../../react/src/Rating/README.md); the markup is the web's for the same props.

## Vue

- `v-model` is the rating (`modelValue`, `update:modelValue`), `null` for none; `value` still works, and with neither it keeps its own from `defaultValue`.
- The web's `onChange` is the `change` emit, `(event, value)`, `null` when the rating is cleared; `onChangeActive` is the `changeActive` emit, `(event, value)`, with the hovered value, `-1` when the pointer leaves.
- `icon` and `emptyIcon` are slots of the same names, drawn for each item; without them the items are the `star` and `star_border` icons.
- `getLabelText` is a prop, a function of the value, as on the web.
- `highlightSelectedOnly`, `readOnly`, `disabled`, `required` and `error` are booleans: `<Rating read-only>` is `true`.
- The `aria-*` and `data-*` attributes, `class`, `style` and the style props of the space go to the group, as on the web.
- In a `FormControl` it reads the field state with `useFormControl`: the id, `size`, `color`, `error`, `disabled` and `required`; its `FormLabel` names the group with `aria-labelledby`, and `aria-describedby` names the `FormHelperText` while one is rendered.
- The radios share one name, generated with `useId` unless `name` is given.
- The template ref is the component; `$el` is its group.
