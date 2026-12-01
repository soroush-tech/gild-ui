# Flex

A `View` that is a flex container, a column by default, as in `@gild-ui/react`. **Server-renderable.**

```vue
<script setup lang="ts">
import { Flex } from '@gild-ui/vue/Flex'
</script>

<template>
  <Flex flexDirection="row" :gap="2" alignItems="center">...</Flex>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/Flex/README.md), and the props of [`View`](../View/README.md): the content is the default slot, `class` is the class, the style props are attributes in camelCase.
