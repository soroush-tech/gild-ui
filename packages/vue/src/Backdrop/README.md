# Backdrop

The dimmed, full-viewport scrim of `@gild-ui/react`, rendered behind a modal's content, as a Vue component. Built on `View`: it takes every prop of a `View`. **Server-renderable.**

```vue
<script setup lang="ts">
import { Backdrop } from '@gild-ui/vue/Backdrop'
</script>

<template>
  <Backdrop aria-hidden="true" @click="close" />
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/Backdrop/README.md); the markup is the web's for the same props. Fixed to the viewport, behind the content (`z-index: -1`), with `pointer-events: none`, in the theme `backdrop` background unless `bg` says otherwise.

## Vue

- The content, if any, is the default slot; `class` is the class.
- Listeners (`@click`) and `aria-*` / `data-*` go to the element. With `pointer-events: none` a click passes through it, as on the web: `Modal` closes on a click of its own root.
- The style props are attributes in camelCase, as on `View`.
