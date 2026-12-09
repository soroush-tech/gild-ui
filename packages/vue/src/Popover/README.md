# Popover

Places its content next to an anchor, teleported above the page, as in `@gild-ui/react`. It is built on [`Modal`](../Modal/README.md), so it has the portal, the optional backdrop, the focus management, the scroll lock and the close on Escape or a click outside - then places the surface: the point of the anchor (`anchorOrigin`) meets the point of the surface (`transformOrigin`), flipped to the other side of the anchor when the first has no room, and kept `marginThreshold` from the edges of the window. `left` and `right` are the start and end sides: right to left, the placement is the mirror.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Popover } from '@gild-ui/vue/Popover'
import { Button } from '@gild-ui/vue/Button'

const anchor = ref<HTMLElement | null>(null)
</script>

<template>
  <Button @click="anchor = $event.currentTarget">Open</Button>
  <Popover
    :open="anchor !== null"
    :anchor-el="anchor"
    :anchor-origin="{ vertical: 'bottom', horizontal: 'left' }"
    @close="anchor = null"
  >
    <p>Popover content</p>
  </Popover>
</template>
```

Same props, slots (`root`, `positioner`) and owner state as the [web's](../../../react/src/Popover/README.md); the markup and the placement are the web's for the same props (the placement is one function of `@gild-ui/shared`).

## Vue

- The content is the default slot.
- `onClose` is the `close` emit, `(event, reason)` with the reason `'escapeKey'` or `'backdropClick'`. `v-model:open` is `open` and the `update:open` emit, with `false`, sent with every close request.
- `action` is the template ref: the component exposes `updatePosition()`, which places it again (a ref of a template is Vue's form of the web's imperative handle).
- The surface, the slot `root`, is the popover itself: `class`, `data-*` and `aria-*` attributes (a `role` and a name, for one) go there, with `style`.
- It is placed after every render while open, and again on a resize of the window (and a scroll, with `disableScrollLock`).
- On a server it renders nothing: the body it teleports to is not known.
