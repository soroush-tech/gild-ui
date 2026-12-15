# Slide

Slides one child in from an edge of the window and back out, as in `@gild-ui/react`. Its way out is measured as it starts, so it leaves the window from wherever it sits; `direction` is mirrored in a right-to-left page. Out, the child is hidden. A user who asked for less motion (`prefers-reduced-motion: reduce`) sees it change at once, and the events still come.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Slide } from '@gild-ui/vue/Slide'
import { View } from '@gild-ui/vue/View'

const isOpen = ref(false)
</script>

<template>
  <Slide :is-shown="isOpen" direction="up">
    <View bg="paper" :p="3">Content</View>
  </Slide>
</template>
```

Same props as the [web's](../../../react/src/Slide/README.md); the markup is the web's for the same props: the transition draws on its child and renders no element of its own. The time and the easing come from `theme.transitions`.

## Vue

- The one element that moves is the default slot: an element, or a component that renders one element. An element takes the transition's style in its `style` attribute, as on the web; a component of this package takes it as a class, after the entries of its own `style`, and the move starts and ends on its element.
- `onEnter`, `onEntering`, `onEntered`, `onExit`, `onExiting` and `onExited` are the events `enter`, `entering`, `entered`, `exit`, `exiting` and `exited` (`@entered`), each with the element that moves.
- `isShown`, `shouldAppear`, `shouldMountOnEnter` and `shouldUnmountOnExit` are booleans; a template takes them in kebab-case (`:is-shown`, `should-unmount-on-exit`).
- Right to left is read from the nearest `dir` attribute, as on the web.
- Vue's own `Transition` is not used: it moves an element as it enters or leaves the tree, and `Slide` keeps it in the tree, hidden, unless `shouldUnmountOnExit` is on, with the same states and timing as the web.
- It takes no attributes of its own: give `class`, `data-*` and listeners to the child.
