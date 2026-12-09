# Skeleton

A placeholder while content loads, as in `@gild-ui/react`: the `text`, `circular` and `rectangular` shapes, the `pulse` and `wave` animations (or none, and none under `prefers-reduced-motion: reduce`), a size given or the size of its content. Slots `root` and `content`. **Server-renderable.**

```vue
<script setup lang="ts">
import { Skeleton } from '@gild-ui/vue/Skeleton'
import { Typography } from '@gild-ui/vue/Typography'
</script>

<template>
  <Skeleton variant="circular" :width="40" :height="40" />
  <Skeleton><Typography variant="h3">A title of this length</Typography></Skeleton>
</template>
```

Same props, slots and owner state as the [web's](../../../react/src/Skeleton/README.md); the markup is the web's for the same props.

## Vue

- The content is the default slot: drawn invisible, it gives the skeleton its size. A slot with only an empty text or a comment is no content.
- `:animation="false"` turns the animation off.
- `as` takes a tag name or a Vue component for the root, as on the web.
- The style props of the space are attributes on the root, in camelCase. The other attributes and the listeners go to the root.
