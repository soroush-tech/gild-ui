# Icon

A themeable SVG icon from the registry, as in `@gild-ui/react`: `name`, `color`, `size`. The icons are the web's, written once for every platform. **Server-renderable.**

```vue
<script setup lang="ts">
import { Icon } from '@gild-ui/vue/Icon'
</script>

<template>
  <Icon name="hub" color="primary" size="2rem" />
</template>
```

Same props, slot (`root`), owner state and icon names as the [web's](../../../react/src/Icon/README.md); the markup is the web's for the same props.

## Vue

- It has no slots: the glyph is the icon's.
- `icons` is the registry as Vue functional components, each drawing its `svg` with the attributes it is given (`<component :is="icons.hub" />`).
- The style props (`m`, `width`, ...) are attributes in camelCase, on the `svg` as classes. The other attributes and the listeners go to the `svg`.
- It renders `aria-hidden="true"`; pass `aria-hidden="false"` and an `aria-label` for a meaningful icon.
