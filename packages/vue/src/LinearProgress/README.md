# LinearProgress

A linear progress bar, as in `@gild-ui/react`: indeterminate, query (the same, reversed), determinate (the bar of `value` between `min` and `max`), with a buffer or a spinning segment, and the `progressbar` role and its values. Slots `root`, `track`, `dash`, `bar`, `traveler`, `segment` and `secondaryBar`. **Server-renderable.**

```vue
<script setup lang="ts">
import { LinearProgress } from '@gild-ui/vue/LinearProgress'
</script>

<template>
  <LinearProgress />
  <LinearProgress variant="determinate" :value="30" buffer :value-buffer="60" round />
</template>
```

Same props, slots and owner state as the [web's](../../../react/src/LinearProgress/README.md); the markup is the web's for the same props.

## Vue

- It has no slots: the bars are drawn by the component.
- `buffer`, `spinning`, `disableTransition`, `showTrack` and `round` are booleans: `<LinearProgress round>` is `round="true"`. Props take kebab-case in a template (`value-buffer`, `disable-transition`, `show-track`).
- The style props of the space and the layout are attributes on the root, in camelCase. The other attributes and the listeners go to the root; `aria-label` replaces `Loading`.
