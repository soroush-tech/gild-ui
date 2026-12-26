# Collapse

Opens and closes its content by its height - or, horizontal, its width - as in `@gild-ui/react`. The root is a grid of one track, which moves from nothing to the size of the content, so what follows it moves with it and content that grows keeps showing. Closed, it keeps `collapsedSize`, and its content is `inert` when that is nothing. A user who asked for less motion (`prefers-reduced-motion: reduce`) sees it change at once, and the events still come.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Collapse } from '@gild-ui/vue/Collapse'
import { Typography } from '@gild-ui/vue/Typography'

const isOpen = ref(false)
</script>

<template>
  <Collapse :is-shown="isOpen">
    <Typography>Content that opens and closes.</Typography>
  </Collapse>
</template>
```

Same props, slots (`root`, `wrapper`, `inner`) and owner state as the [web's](../../../react/src/Collapse/README.md); the markup is the web's for the same props. `theme.components.Collapse` styles the slots and sets the defaults of `orientation`, `collapsedSize`, `timeout`, `easing` and `shouldAppear`.

## Vue

- What opens and closes is the default slot.
- `onEnter`, `onEntering`, `onEntered`, `onExit`, `onExiting` and `onExited` are the events `enter`, `entering`, `entered`, `exit`, `exiting` and `exited` (`@entered`), each with the root.
- `class`, `data-*` and `aria-*` attributes go on the root, with `style`; `slotProps` reaches the `wrapper` and the `inner` box.
- `isShown`, `shouldAppear`, `shouldMountOnEnter` and `shouldUnmountOnExit` are booleans; a template takes them in kebab-case (`:is-shown`, `collapsed-size`).
- Vue's own `Transition` is not used: `Collapse` keeps its content in the tree, closed, unless `shouldUnmountOnExit` is on, with the same states and timing as the web.
