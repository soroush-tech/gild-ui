# Avatar

A person's picture, as in `@gild-ui/react`: its image (`src`, `srcSet`, `alt`), a `fallback` image when it fails, and the default slot (initials, an icon) when every image fails or none is given. `variant` (`circular`, `rounded`, `square`), `size` (`theme.avatar`), `ring`, `ringColor` and `ringWidth`; the slots `root` and `img`. **Server-renderable.**

```vue
<script setup lang="ts">
import { Avatar } from '@gild-ui/vue/Avatar'
</script>

<template>
  <Avatar src="/ann.png" fallback="/placeholder.png" alt="Ann" ring>AN</Avatar>
  <Avatar variant="rounded" size="lg">BK</Avatar>
</template>
```

Same props, slots and owner state as the [web's](../../../react/src/Avatar/README.md); the markup is the web's for the same props.

## Vue

- What shows when no image loads is the default slot (`children` of the web).
- `class` is the class of the root, and `slotProps.img` the image's; `srcSet` is written `srcset` on the image.
- A new `src`, `srcSet` or `fallback` starts over from the first source.
- `ring` is a boolean (`<Avatar ring>`); props take kebab-case in a template (`ring-color`). The style props of `Flex` but the padding are attributes in camelCase.
