# motion

How a Vue app animates: the builders of the styling engine's motion package (`animation`, `transition`, `spring`, `stagger`, the easings), its composables (`useMotionValue`, `useSpringValue`, `useTransformValue`, `useAnimate`, `useInView`, `useToggle`) and `keyframes`. An app never imports the engine's packages; everything it needs to animate is here. **Server-renderable**: the builders return plain style objects, and `renderToString` writes their CSS.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { styled } from '@gild-ui/vue'
import { animation, easeOut, keyframes, transition, useInView } from '@gild-ui/vue/motion'

const rise = keyframes({
  from: { opacity: 0, transform: 'translateY(8px)' },
  to: { opacity: 1, transform: 'none' },
})

const Card = styled('div')({
  ...animation({ keyframes: rise, duration: 300, easing: easeOut, fill: 'both' }),
  ...transition({ property: 'transform', duration: 150 }),
})

// The template ref of a component is the component: its element is `$el`.
const card = ref<{ $el: Element } | null>(null)
const isInView = useInView(() => card.value?.$el)
</script>

<template>
  <Card ref="card">{{ isInView ? 'In view' : 'Not yet' }}</Card>
</template>
```

The same names as the web's `@gild-ui/react/motion`, described in [the motion docs](../../../react/docs/motion.md); the hooks are composables, called in `setup`. `useInView` takes a template ref or a getter of the element and returns a ref of the boolean, and `useToggle` returns refs, where the web's return values; a motion value is not a ref, and changing it renders nothing.

## Animate `transform` and `opacity`

Animate `transform` and `opacity` only: the browser moves them with no layout and no paint for each frame. `left`, `width`, `height`, `margin` or `top` lay the page out on every frame. Never write a `transition:` or an `animation:` string by hand: `animation()` and `transition()` write the block for a visitor who asked for less motion.

## A value that changes

- **A loop or an entrance** is `keyframes` with `animation()` in the static style: one rule, no script per frame.
- **A value from props, eased between values** (a determinate progress) is one CSS variable from `useStyleValue` of `@gild-ui/vue`, read by the static style, with `transition()`: one variable write per change, never a new style value.
- **A value that follows a drag, a spring, the scroll or the pointer** is `useMotionValue`, `useSpringValue` or `useTransformValue`: one variable write per frame.
