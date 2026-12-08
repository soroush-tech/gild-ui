# Fab

A floating action button, as in `@gild-ui/react`: the one main action of a page, circular - its icon - or extended (`variant="extended"`), a pill with a label. It is a `Button`, raised on a shadow that lifts on hover, as tall as an avatar of its `size`, with a touch target of at least `theme.space[6]`. `isCollapsed` draws an extended fab as its icon alone and back, the label moving over `theme.transitions` and staying in the tree for the fab's name.

```vue
<script setup lang="ts">
import { Fab } from '@gild-ui/vue/Fab'
</script>

<template>
  <Fab aria-label="Add" @click="add"><AddIcon /></Fab>

  <Fab variant="extended" :is-collapsed="scrolled" @click="compose">
    <template #startIcon><EditIcon /></template>
    Compose
  </Fab>
</template>
```

Same props, slots (`root`, `label`, `labelText`) and owner state as the [web's](../../../react/src/Fab/README.md); the markup is the web's for the same props.

## Vue

- The content is the default slot: a circular fab's icon, or an extended fab's label. `startIcon` (a `ReactNode` prop of the web) is a slot of the same name, drawn by an extended fab only.
- `onClick` and the other listeners are Vue listeners (`@click`), given to the button. `disabled` and `isCollapsed` are booleans.
- Where it floats is the page's: no position is built in, as on the web. A fab with no text - a circular one - must be named: `aria-label` or `aria-labelledby`.
- The template ref is the component; `$el` is its `button`.
