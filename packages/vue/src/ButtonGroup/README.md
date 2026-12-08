# ButtonGroup

Related buttons joined into one cluster, as in `@gild-ui/react`: adjacent borders collapse into one seam, and the group's `borderRadius` rounds only its outer corners - on the start and end sides of a row, so they follow the buttons right to left, or the top and bottom of a column (`orientation="vertical"`). It gives its buttons `variant` (`'outlined'` by default), `color`, `size`, `disabled` and `fullWidth`; a button's own prop wins.

```vue
<script setup lang="ts">
import { Button } from '@gild-ui/vue/Button'
import { ButtonGroup } from '@gild-ui/vue/ButtonGroup'
</script>

<template>
  <ButtonGroup variant="contained" aria-label="Text alignment">
    <Button>Left</Button>
    <Button>Center</Button>
    <Button>Right</Button>
  </ButtonGroup>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/ButtonGroup/README.md); the markup is the web's for the same props: a `div` with `role="group"`.

## Vue

- The buttons are the default slot.
- The group's props reach its buttons through `provide` and `inject` under `ButtonGroupContext` (the web's context), a computed value, so a change of the group's props reaches them. A `Button` anywhere below the group reads it.
- `disabled` and `fullWidth` are booleans: `<ButtonGroup disabled>` is `disabled="true"`. Props take kebab-case in a template (`full-width`, `border-radius`).
- `as` takes a tag name or a Vue component. `class`, `id`, `aria-*`, `data-*` and the listeners go on the root, with `style`.
