# AlertTitle

The title of an `Alert`, as in `@gild-ui/react`: the first line of its message, in a heavier weight. **Server-renderable.**

```vue
<script setup lang="ts">
import { Alert, AlertTitle } from '@gild-ui/vue/Alert'
</script>

<template>
  <Alert severity="success">
    <AlertTitle>Saved</AlertTitle>
    Your changes are live.
  </Alert>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../../react/src/Alert/AlertTitle/README.md); the markup is the web's for the same props.

## Vue

- The title is the default slot; `class`, `data-*` and `aria-*` attributes go on the root, with `style`.
