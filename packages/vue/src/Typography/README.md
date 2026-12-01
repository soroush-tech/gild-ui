# Typography

Text with the variants of the theme, as in `@gild-ui/react`: `variant`, `color`, `align`, `gutterBottom`, `noWrap`, `as`. The tag of a variant is the one `theme.typography` names. **Server-renderable.**

```vue
<script setup lang="ts">
import { Typography } from '@gild-ui/vue/Typography'
</script>

<template>
  <Typography variant="h1" color="primary">Title</Typography>
  <Typography as="span" noWrap>A long line</Typography>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/Typography/README.md).

## Vue

- The content is the default slot; `class` is the class.
- `as` takes a tag name or a Vue component, which is given the classes of the text in its `class`.
- The style props are attributes in camelCase; `align`, `gutterBottom`, `noWrap` and `variant` are props and take kebab-case in a template (`gutter-bottom`).
