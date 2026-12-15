# ScrollArea

A scrolling area whose scrollbars are drawn over its content, as in `@gild-ui/react`: they show while the pointer is over it or focus is inside, the thumb drags, the track pages, and the scrolling itself stays native. `axes` is `'y'` (the default), `'x'` or `'both'`; a track runs down the end edge (the left, right to left) or along the bottom. Colors come from `theme.background.scrollbar` and `scrollbarTrack`, sizes from `theme.space`.

```vue
<script setup lang="ts">
import { ScrollArea } from '@gild-ui/vue/ScrollArea'
</script>

<template>
  <ScrollArea maxHeight="320px" aria-label="Messages" :tab-index="0">
    <MessageList />
  </ScrollArea>
</template>
```

Same props, slots (`root`, `viewport`, `track`, `thumb`) and owner state as the [web's](../../../react/src/ScrollArea/README.md); the markup is the web's for the same props. The thumb's measure, drag and paging are the web's, shared.

## Vue

- What scrolls is the default slot.
- `class` and the space and size props (`m`, `maxHeight`, ...) go to the root, the frame; `data-*`, `aria-*` and the listeners (`@scroll`) go to the scrolling box. `aria-label` or `aria-labelledby` makes it a `region`.
- `tabIndex` (`:tab-index="0"`, or `tabindex="0"`) puts the scrolling box in the tab order, for content with nothing focusable in it.
- `viewportRef` takes a ref or a function, which gets the scrolling element (and `null` when it goes).
- The thumb's place is a live value of the engine (`useStyleValue`): a scroll changes a CSS variable and writes no rule. On a server no track is drawn, as on the web: nothing is measured there.
