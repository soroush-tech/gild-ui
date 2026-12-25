# ToggleButton

Toggle buttons, as in `@gild-ui/react`: `ToggleButton`, an outlined `Button` that shows whether it is on (`aria-pressed`), alone or in a `ToggleButtonGroup`, a `ButtonGroup` with single (`isExclusive`) or multiple selection. A selected button is filled with a translucent tone of its color, its text and border in that color (in `default`, a surface tone too faint to read, its text is the theme's); an unselected one is neutral. The group gives its buttons their selection, and its `color`, `size`, `disabled` and `fullWidth` (a button's own prop wins).

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { ToggleButton, ToggleButtonGroup } from '@gild-ui/vue/ToggleButton'

const platform = ref<string | null>('web')
const formats = ref<string[]>([])
const isBold = ref(false)
</script>

<template>
  <ToggleButtonGroup v-model="platform" is-exclusive aria-label="Platform">
    <ToggleButton value="web">Web</ToggleButton>
    <ToggleButton value="android">Android</ToggleButton>
    <ToggleButton value="ios">iOS</ToggleButton>
  </ToggleButtonGroup>

  <ToggleButtonGroup v-model="formats" aria-label="Formatting">
    <ToggleButton value="bold">Bold</ToggleButton>
    <ToggleButton value="italic">Italic</ToggleButton>
  </ToggleButtonGroup>

  <ToggleButton value="bold" :is-selected="isBold" @change="isBold = !isBold">Bold</ToggleButton>
</template>
```

Same props, slots (`root` of each) and owner state as the web's ([ToggleButton](../../../react/src/ToggleButton/ToggleButton/README.md), [ToggleButtonGroup](../../../react/src/ToggleButton/ToggleButtonGroup/README.md)); the markup is the web's for the same props: a `div` with `role="group"` around `button`s with `aria-pressed`.

## Vue

- The group's value is `v-model` (`modelValue` and `update:modelValue`); `value` still works. A press sends `change` with the next selection, as the web's `onChange` fires: a value or `null` when `isExclusive`, a list (possibly empty) otherwise. The group is controlled: the selection changes when the app takes the new value.
- A `ToggleButton` sends `change` with its `value` when it is pressed, after the app's own `@click`. In a group, its selection comes from the group's value unless `is-selected` is given.
- The label is the default slot; `startIcon`, `endIcon` and `loadingIndicator` are slots, as `Button`'s.
- The group's selection reaches its buttons through `provide` and `inject` under `ToggleButtonGroupContext` (the web's context), a computed value; the look through `ButtonGroupContext`.
- `isExclusive`, `isSelected`, `disabled` and `fullWidth` are booleans. Props take kebab-case in a template (`is-exclusive`, `full-width`). `type` is `'button'` unless given.
- `class`, `id`, `aria-*`, `data-*` and the listeners go on the root, with `style`. Each has one slot, the root, so neither takes `slotProps`.
- The group renders `role="group"`: give it `aria-label` or `aria-labelledby`. A button with an icon alone needs an `aria-label`.
