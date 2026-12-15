# Grid

A `View` that is a CSS grid, as in `@gild-ui/react`: the grid props (`gridTemplateColumns`, `gridColumn`, ...), the flexbox alignment props, the gaps from `theme.space`, and `layout`, which lays it out on the theme's columns, gutter and margin per breakpoint (`layout`, `:layout="{ lg: { columns: 16 } }"`). An item takes columns with `span` (`<View :span="6">`, `span="full"`). **Server-renderable.**

```vue
<script setup lang="ts">
import { Grid } from '@gild-ui/vue/Grid'
import { View } from '@gild-ui/vue/View'
</script>

<template>
  <Grid layout>
    <View :span="{ xs: 'full', md: 8 }">Main</View>
    <View :span="{ xs: 'full', md: 4 }">Aside</View>
  </Grid>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/Grid/README.md), and the props of [`View`](../View/README.md): the items are the default slot, `class` is the class, the style props are attributes in camelCase. The markup is the web's for the same props.
