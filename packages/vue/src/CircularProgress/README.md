# CircularProgress

A circular progress indicator, as in `@gild-ui/react`: indeterminate (it turns, and its dash grows and shrinks) or determinate (the arc of `value` between `min` and `max`), with the `progressbar` role, its values and the slots `root`, `track` and `circle`. **Server-renderable.**

```vue
<script setup lang="ts">
import { CircularProgress } from '@gild-ui/vue/CircularProgress'
</script>

<template>
  <CircularProgress />
  <CircularProgress variant="determinate" :value="60" show-track />
</template>
```

Same props, slots and owner state as the [web's](../../../react/src/CircularProgress/README.md); the markup is the web's for the same props.

## Vue

- It has no slots: the ring is drawn by the component.
- `disableShrink`, `spinning`, `disableTransition` and `showTrack` are booleans: `<CircularProgress spinning>` is `spinning="true"`. Props take kebab-case in a template (`show-track`, `disable-shrink`, `disable-transition`).
- The style props of the space and the layout are attributes on the root, in camelCase. The other attributes and the listeners go to the root; `aria-label` replaces `Loading`.
