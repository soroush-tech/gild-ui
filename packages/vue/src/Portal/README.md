# Portal

Renders its content into a DOM node outside the parent hierarchy - the document body by default - as `Portal` of `@gild-ui/react` does, with Vue's `Teleport`. Used by the overlays (`Modal`) so their content escapes the `overflow`, `transform` and stacking contexts of their ancestors.

```vue
<script setup lang="ts">
import { Portal } from '@gild-ui/vue/Portal'
</script>

<template>
  <Portal :container="() => target">
    <p>Rendered in the target</p>
  </Portal>
</template>
```

Same props as the [web's](../../../react/src/Portal/README.md), and the same container rules: an element, a function that returns one, or `null` / nothing for the document body.

## Vue

- The content is the default slot (`children` of the web).
- It teleports inside the wrapper of the nearest nested `ThemeProvider`, so the theme of the subtree reaches the content. The outermost provider renders no element, so under it the content is a direct child of the container.
- A change of `container` moves the content.
- On a server it renders nothing: the body is not known. The content mounts on the client.
- It renders no element of its own: attributes given to it go nowhere.
