# FabMenu

A `Fab` that opens a stack of actions - extended pills, each a `FabMenuItem` - from one corner of a page, as in `@gild-ui/react`. The trigger is a disclosure button (`aria-expanded`, `aria-controls`) whose icon turns to a close one while the menu is open. The actions zoom in over `theme.transitions`, the one next to the trigger first. Where it floats is the page's: no position is built in.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { FabMenu, FabMenuItem } from '@gild-ui/vue/FabMenu'

const isOpen = ref(false)
</script>

<template>
  <FabMenu v-model:is-open="isOpen" aria-label="Create">
    <FabMenuItem @click="newDocument">
      <template #icon><Icon name="add" color="inherit" /></template>
      New document
    </FabMenuItem>
    <FabMenuItem @click="newFolder">New folder</FabMenuItem>
  </FabMenu>
</template>
```

Same props, slots (`root`, `list`) and owner state as the [web's](../../../react/src/FabMenu/FabMenu/README.md); the markup is the web's for the same props. Measured against the window as on the web: a row that does not fit beside the trigger becomes a column, a column with no `align` goes toward the side with more room, and a column is no wider or taller than the room it has. The keys are the web's: the arrows of its axis open it and walk the actions and the trigger, Home and End go to the ends, Escape closes it; a press anywhere else closes it too.

## Vue

- The actions are the default slot: `FabMenuItem`s, directly or through a `v-for` or a `<template>`.
- `icon`, `closeIcon` and `label` (`ReactNode` props of the web) are slots of the same names. A `label` slot makes the trigger an extended fab, named by its label; without it, the trigger is a circle and needs `aria-label`.
- `onOpen` and `onClose` are the `open` and `close` events, each with the event. `isOpen` is controlled, and `v-model:isOpen` (`update:isOpen`) follows it; `defaultOpen` starts it open when uncontrolled.
- `data-*` and `aria-*` attributes (`data-testid` too) go to the trigger, which keeps its own `aria-expanded` and `aria-controls`; `class`, `style`, the style props (`m`, `p`, ..., in camelCase) and `slotProps.root` to the root.
- The template ref is the component; `$el` is its root.

## FabMenuItem

One action of a `FabMenu`: an extended `Fab` of the menu's size, `secondary` unless it is given a `color`. The label is the default slot and its icon the `icon` slot. A press runs `@click`, closes the menu and returns the focus to the trigger. It takes any `Fab` prop but its shape (`variant`, `size`, `isCollapsed`), and must be in a `FabMenu`.
