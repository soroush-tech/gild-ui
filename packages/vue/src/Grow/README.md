# Grow

Grows one child in from three quarters of its size, fading as it does, and shrinks it out, as in `@gild-ui/react`. Out, the child is hidden. A user who asked for less motion (`prefers-reduced-motion: reduce`) sees it change at once, and the events still come.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Grow } from '@gild-ui/vue/Grow'
import { View } from '@gild-ui/vue/View'

const isOpen = ref(false)
</script>

<template>
  <Grow :is-shown="isOpen">
    <View bg="paper" :p="3">Content</View>
  </Grow>
</template>
```

Same props as the [web's](../../../react/src/Grow/README.md); the markup is the web's for the same props: the transition draws on its child and renders no element of its own. The time and the easing come from `theme.transitions`.

## Vue

- The one element that moves is the default slot: an element, or a component that renders one element. An element takes the transition's style in its `style` attribute, as on the web; a component of this package takes it as a class, after the entries of its own `style`.
- `onEnter`, `onEntering`, `onEntered`, `onExit`, `onExiting` and `onExited` are the events `enter`, `entering`, `entered`, `exit`, `exiting` and `exited` (`@entered`), each with the element that moves.
- `isShown`, `shouldAppear`, `shouldMountOnEnter` and `shouldUnmountOnExit` are booleans; a template takes them in kebab-case (`:is-shown`, `should-unmount-on-exit`).
- Vue's own `Transition` is not used: it moves an element as it enters or leaves the tree, and these keep it in the tree, hidden, unless `shouldUnmountOnExit` is on, with the same states and timing as the web.
- It takes no attributes of its own: give `class`, `data-*` and listeners to the child.
