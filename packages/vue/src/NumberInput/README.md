# NumberInput

A field for a number, as in `@gild-ui/react`: a text input with `role="spinbutton"` that reads and writes the number in its locale, clamps it to `min` and `max`, and steps by the arrow keys, Home and End, the wheel and buttons that repeat while held. A hidden input carries the raw number to a form; in a `FormControl` it takes the field's state.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { NumberInput } from '@gild-ui/vue/NumberInput'

const quantity = ref<number | null>(1)
</script>

<template>
  <NumberInput
    v-model="quantity"
    :min="0"
    :max="99"
    increment-label="Increase"
    decrement-label="Decrease"
  >
    <template #endContent>pcs</template>
  </NumberInput>
</template>
```

Same props, slots (`root`, `input`, `content`, `spinButtons`, `increment`, `decrement`) and owner state as the [web's](../../../react/src/NumberInput/README.md); the markup is the web's for the same props.

## Vue

- `v-model` is the number (`modelValue`, `update:modelValue`), `null` for none; `value` still works, and with neither it keeps its own from `defaultValue`.
- The web's `onChange` is the `change` emit, sent as the number changes (typed, stepped or cleared); `onChangeCommitted` is the `changeCommitted` emit, sent when it is settled (blur, Enter, a step, Home or End).
- `startContent` and `endContent` are slots of the same names: an icon before the number, a unit or a button after it.
- The `data-*` and `aria-*` attributes go to the field, the element with the role, as on the web; `class`, `style` and the style props of the space and the width go to the frame, in camelCase.
- `shouldSnapOnStep`, `shouldScrubOnWheel`, `error`, `disabled`, `readOnly`, `required`, `fullWidth` and `autoFocus` are booleans: `<NumberInput disabled>` is `true`.
- In a `FormControl` (and a `Form`) it reads the field state with `useFormControl`: the id its `FormLabel` targets, `size`, `color`, `textColor`, `error`, `disabled`, `required` and `fullWidth`, an own prop winning; `aria-describedby` names the `FormHelperText` while one is rendered.
- `useHoldRepeat(action, { delay, interval })` is the composable of the step buttons: `start` runs `action` at once and again while held, `stop` ends it, and it ends when the component goes. Call it in `setup`.
- The template ref is the component; `$el` is its frame.
