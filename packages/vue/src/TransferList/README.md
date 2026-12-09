# TransferList

A transfer list, as in `@gild-ui/react`: two lists, and the buttons that move the checked items from one to the other. Each list is a list of rows whose `Checkbox` is the row, so it is one tab stop and the label toggles it. The value is the values on the right; the items keep their own order on each side, and a disabled item stays where it is. With `hasSelectAll` each list's header has a checkbox - all, some or none checked - and the count beside it; `shouldShowMoveAll` adds the buttons that move every enabled item at once. Every name - the lists' titles, the four buttons - is yours: no built-in English. In a `FormControl` it takes the field's size, color, error and disabled state, and its `FormLabel` names the group.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { TransferList, type TransferListValue } from '@gild-ui/vue/TransferList'

const items = [
  { value: 'a', label: 'Apple' },
  { value: 'b', label: 'Banana' },
]
const chosen = ref<TransferListValue[]>([])
</script>

<template>
  <TransferList
    v-model="chosen"
    :items="items"
    leftLabel="Choices"
    rightLabel="Chosen"
    moveRightLabel="Move right"
    moveLeftLabel="Move left"
  />
</template>
```

Same props, slots (`root`, `list`, `header`, `title`, `count`, `items`, `item`, `controls`, `icon`) and owner state as the [web's](../../../react/src/TransferList/README.md); the markup is the web's for the same props. `theme.components.TransferList` styles the slots and sets the defaults of `size`, `color`, `shouldShowMoveAll`, `hasSelectAll` and the four button labels.

## Vue

- `v-model` holds the values on the right (`modelValue`, `update:modelValue`). `value` still works, and wins when there is no `v-model`; without either, the list keeps its own, from `defaultValue`.
- `onChange` is the `change` emit, sent with the values now on the right as items move.
- `class`, `style`, the space props, `data-*` and `aria-*` go on the root, the `role="group"`.
- `shouldShowMoveAll`, `hasSelectAll`, `disabled` and `error` are booleans (`<TransferList hasSelectAll>`).
- It has no slots: its words are props, as on the web.
