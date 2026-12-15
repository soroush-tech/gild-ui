# Quote

A `View` with a 2px primary border on the side its text starts - the left, the right in a right-to-left page, with or without the plugin - as in `@gild-ui/react`. For quotations, terminal readouts and the blockquotes of markdown. **Server-renderable.**

```vue
<script setup lang="ts">
import { Quote } from '@gild-ui/vue/Quote'
import { Typography } from '@gild-ui/vue/Typography'
</script>

<template>
  <Quote :pl="2">
    <Typography>Simplicity is prerequisite for reliability.</Typography>
  </Quote>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/Quote/README.md), the props of [`View`](../View/README.md); the markup is the web's for the same props.

## Vue

- The content is the default slot; `class` is the class.
- The style props are attributes in camelCase.
- `theme.components.View` applies to it too, under `theme.components.Quote`, as on the web.
