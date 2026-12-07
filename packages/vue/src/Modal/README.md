# Modal

The overlay of `@gild-ui/react`: its content moves to the body (`Teleport`), the page is dimmed, hidden from assistive technology and locked from scrolling, focus is trapped, and Escape or a click on the backdrop closes it.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Modal } from '@gild-ui/vue/Modal'
import { View } from '@gild-ui/vue/View'

const open = ref(false)
</script>

<template>
  <Modal v-model:isOpen="open">
    <View bg="modal" :p="3">...</View>
  </Modal>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/Modal/README.md); the markup is the web's for the same props. The focus, scroll and `aria-hidden` bookkeeping is the one of the web, shared.

## Vue

- The content is the default slot.
- Its only slot is the root, so it takes no `slotProps`: `class`, `data-*` and `aria-*` attributes go on the root, with `style`.
- `onClose` is the `close` emit, `(event, reason)` with the reason `'escapeKey'` or `'backdropClick'`. `v-model:isOpen` is `isOpen` and the `update:isOpen` emit, with `false`, sent with every close request.
- It teleports to `portalContainer` or the body, inside the wrapper of the nearest nested `ThemeProvider` so the theme of the subtree reaches it. On a server it renders nothing while it portals: the body is not known.
- Not in this round: the `Drawer`, `Popover` and others that build on it.
