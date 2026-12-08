# Image

An `img` with a fallback, as in `@gild-ui/react`: it tries the candidates of `srcSet`, then `src` alone, then `fallback`, and says it failed once none loaded. `objectFit`, `objectPosition`, a `borderRadius` of the theme and the style props. **Server-renderable.**

```vue
<script setup lang="ts">
import { Image } from '@gild-ui/vue/Image'
</script>

<template>
  <Image
    src="/photo.jpg"
    fallback="/placeholder.jpg"
    alt="A photo"
    objectFit="cover"
    :width="320"
    @error="report"
  />
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/Image/README.md); the markup is the web's for the same props.

## Vue

- `onError` is the `error` emit, sent once, when every source failed (`@error`). The `error` event of the element is the component's own: it moves to the next source.
- `srcSet` is a prop: `src-set` (or `:srcSet`) in a template; `srcset` is not read.
- A new `src`, `srcSet` or `fallback` starts again from the first source.
- The style props (`objectFit`, `width`, `m`, ...) are attributes in camelCase. The other attributes (`alt`, `loading`, `fetchPriority`, ...) and the listeners go to the `img`.
