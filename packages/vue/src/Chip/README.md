# Chip

A compact tag, as in `@gild-ui/react`: a label, an optional icon or avatar, and - given a click listener - a button, and - given a delete listener - a delete control. A clickable chip is one tab stop. A deletable one deletes through its control and through Backspace and Delete on the chip, so the control itself is out of the tab order; it is a button of its own, not a child of the chip's, so pressing it never clicks the chip. Every text is yours: the label, and the delete control's name (`deleteLabel`) - no built-in English. **Server-renderable.**

```vue
<script setup lang="ts">
import { Chip } from '@gild-ui/vue/Chip'

const open = () => {}
const remove = () => {}
</script>

<template>
  <Chip label="Design" color="primary" />
  <Chip label="Design" @click="open" />
  <Chip label="Design" deleteLabel="Remove Design" @delete="remove" />
</template>
```

Same props, slots (`root`, `body`, `label`, `icon`, `avatar`, `deleteIcon`) and owner state as the [web's](../../../react/src/Chip/README.md); the markup is the web's for the same props. `theme.components.Chip` styles the slots and sets the defaults of `variant`, `color`, `size`, `shape`, `borderRadius` and `deleteLabel`.

## Vue

- `label` is a prop for text; the `label` slot takes anything else. `icon` and `avatar` are slots of the same names; an avatar takes the icon's place.
- `onClick` is the `click` listener (`@click`): with one, the body is a `button`. `onDelete` is the `delete` listener (`@delete`), called with the click on the control or the `KeyboardEvent` of Backspace and Delete: with one, the chip shows its delete control. Both are declared props, so `@click` reaches the body, not the root.
- `class`, `style` and the space props (`m`, `px`, ...) go on the root; `data-*` (`data-testid` too) and `aria-*` attributes go on the body, the element the user works, after `slotProps.body`.
- `disabled` is a boolean (`<Chip disabled>`).
