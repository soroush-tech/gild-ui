# Paper

A surface of the theme, as in `@gild-ui/react`: a `Flex` column with the background (`theme.defaults.surfaceBg`), the corners (`theme.defaults.surfaceRadius`), a padding of `2` and the shadow of its `elevation` (`0` to `24`, `1` by default). Its text is its theme's `text.initial`, so a `Paper` under a provider of another theme than the page's is read in its own. **Server-renderable.**

```vue
<script setup lang="ts">
import { Paper } from '@gild-ui/vue/Paper'
</script>

<template>
  <Paper :elevation="3" as="section" borderColor="light" borderWidth="thin" borderStyle="solid">
    Content
  </Paper>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/Paper/README.md), and the props of [`Flex`](../Flex/README.md); the markup is the web's for the same props.

## Vue

- The content is the default slot; `class` is the class.
- `as` takes a tag name or a Vue component.
- The style props (`p`, `bg`, `borderRadius`, `borderColor`, `transition`, ...) are attributes in camelCase; `elevation` is a prop.
- `theme.components.Flex` applies to it too, under `theme.components.Paper`, as on the web.
