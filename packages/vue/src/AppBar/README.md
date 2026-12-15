# AppBar

The bar at the top of a page, as in `@gild-ui/react`: a `header` across the width, a `Flex` with the background of `color` (`theme.background`), the padding and font size of `size` (`theme.sizes`), the shadow of `elevation` (`4` by default), the stacking order of `theme.zOrder.appBar`, `position` and `blur`. **Server-renderable.**

```vue
<script setup lang="ts">
import { AppBar } from '@gild-ui/vue/AppBar'
import { Typography } from '@gild-ui/vue/Typography'
</script>

<template>
  <AppBar color="paper" position="sticky" :top="0" flexDirection="row" alignItems="center" blur>
    <Typography variant="h6">Title</Typography>
  </AppBar>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/AppBar/README.md), and the props of [`Flex`](../Flex/README.md) but `bg`; the markup is the web's for the same props.

## Vue

- The content is the default slot; `class` is the class.
- `elevation`, `size` and `blur` are props (`<AppBar blur>` is `blur="true"`); `color`, `position` and the other style props are attributes in camelCase.
- Listeners and `aria-*` / `data-*` attributes go to the `header`.
