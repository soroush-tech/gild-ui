# Button

A button with the looks of the theme, as in `@gild-ui/react`: `variant`, `color`, `size`, `shape`, `fullWidth`, `loading`, icons and the slots `root`, `label`, `icon` and `loader`. With a `href` it is an `<a>`.

```vue
<script setup lang="ts">
import { Button } from '@gild-ui/vue/Button'
</script>

<template>
  <Button variant="outlined" @click="save">
    <template #startIcon><SaveIcon /></template>
    Save
  </Button>
</template>
```

Same props, slots and owner state as the [web's](../../../react/src/Button/README.md); the markup is the web's for the same props.

## Vue

- The label is the default slot. `startIcon`, `endIcon` and `loadingIndicator` (the `ReactNode` props of the web) are slots of the same name.
- `onClick` and the other listeners are Vue listeners (`@click`), given to the element.
- `fullWidth`, `disabled` and `loading` are booleans: `<Button loading>` is `loading="true"`. Props take kebab-case in a template (`full-width`, `loading-position`).
- Inside a [`ButtonGroup`](../ButtonGroup/README.md) it takes the group's `variant`, `color`, `size`, `disabled` and `fullWidth` (injected), unless it sets its own.
- The default spinner is the one of `CircularProgress`, drawn by Button until that component exists.
