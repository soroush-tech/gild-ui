# View

The layout primitive of `@gild-ui/react`, as a Vue component. Renders as `<div>`. **Server-renderable**: `renderToString` gives its markup and classes.

```vue
<script setup lang="ts">
import { View } from '@gild-ui/vue/View'
</script>

<template>
  <View bg="paper" :p="2" borderRadius="md" aria-label="Card">Content</View>
</template>
```

Same props, slot names (`root`, for `slotProps`) and owner state as the [web's](../../../react/src/View/README.md); the markup is the web's for the same props.

## Vue

- The content is the default slot (`children` of the web).
- `class` is the class of the element (`className` of the web); `slotProps.root.className` is unchanged.
- The style props (`m`, `p`, `bg`, `flexDirection`, ...) are attributes: write them in camelCase, in the order their styles should apply. Listeners and `aria-*` / `data-*` go to the element.
- `style` takes entries of `StyleSheet.create`, never a style object or a string.
