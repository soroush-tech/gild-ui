# Autocomplete

A field whose text finds an option in a list, as in `@gild-ui/react`: a `role="combobox"` input with a `role="listbox"` below it (in a `Portal`, placed under the field and flipped for want of room), `aria-activedescendant` on the highlighted option. ArrowDown and ArrowUp open the list and step through it, Home and End go to its ends while it is walked, Enter chooses, Escape closes. It chooses one option, or several with `multiple` - each shown as a `Chip`, the last taken off by Backspace in the empty field - or, with `shouldAllowFreeText`, takes what is typed as a value. In a `FormControl` its `FormLabel` names it, and its size, color, error and disabled state apply. The words - clear, open, close, loading, nothing found - are yours: no built-in English.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Autocomplete } from '@gild-ui/vue/Autocomplete'

const city = ref<string | null>(null)
</script>

<template>
  <Autocomplete
    v-model="city"
    :options="['Berlin', 'Lisbon', 'Oslo']"
    aria-label="City"
    noOptionsText="No city matches"
  />
</template>
```

Same props, slots (`root`, `tags`, `input`, `clearIndicator`, `popupIndicator`, `popup`, `listbox`, `group`, `groupLabel`, `groupItems`, `option`, `status`) and owner state as the [web's](../../../react/src/Autocomplete/README.md); the markup is the web's for the same props, the open list included. `theme.components.Autocomplete` styles the slots and sets the defaults of `variant`, `size`, `color`, `textColor`, `borderRadius`, `bg`, `layer`, `shouldAllowFreeText` and the words.

## Vue

- `v-model` holds the value (`modelValue`, `update:modelValue`): an option or `null`, or a list with `multiple`. `value` still works, and wins when there is no `v-model`; without either, the field keeps its own, from `defaultValue`.
- `v-model:inputValue` holds the text of the field (`inputValue`, `update:inputValue`), as the web's `inputValue` and `onInputChange`.
- `onChange` is the `change` emit, `(event, value, reason)`, sent as the choice changes; `onInputChange` is the `inputChange` emit (`@input-change`), `(event, value, reason)`, sent as the text changes. The reasons are the web's.
- `renderOption` is the scoped slot `option`, given `{ option, isSelected, isHighlighted }`: what a row shows in place of its label.
- The component is generic in its options and in `multiple`, as the web's: `getOptionLabel`, `isOptionEqualToValue`, `filterOptions` and `groupBy` take your options' type.
- `class`, `style` and the style props (`m`, `width`, ...) go on the frame; `data-*`, `aria-*` and the other listeners (`@focus`, ...) go on the input, the element with the role. `aria-label` and `aria-labelledby` name the list too.
- `multiple`, `shouldAllowFreeText`, `isLoading`, `disabled`, `error`, `required` and `fullWidth` are booleans (`<Autocomplete multiple>`).
