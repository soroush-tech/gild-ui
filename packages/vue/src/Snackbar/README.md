# Snackbar

A short message in a corner of the window, teleported, as in `@gild-ui/react`. It hides itself after `autoHideDuration` - the clock stops while the pointer or the focus is on it, and starts again for `resumeHideDuration` (half the time, by default) when they leave - and asks to close on Escape and on a click away, telling why. It is a `role="status"`, announced politely, and never takes the focus. Several at once do not stack: the app queues them.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Snackbar } from '@gild-ui/vue/Snackbar'
import { Button } from '@gild-ui/vue/Button'

const open = ref(false)
</script>

<template>
  <Snackbar v-model:isOpen="open" :auto-hide-duration="4000">
    <template #message>Saved</template>
    <template #action><Button variant="text" @click="undo">Undo</Button></template>
  </Snackbar>
</template>
```

Same props, slots (`root`, `content`, `message`, `action`) and owner state as the [web's](../../../react/src/Snackbar/README.md); the markup is the web's for the same props.

## Vue

- `message` and `action` (`ReactNode` props of the web) are slots of the same names; the default slot (the web's `children`, an `Alert` for one) takes their place.
- `onClose` is the `close` emit, `(event, reason)` with `'timeout'`, `'escapeKeyDown'` or `'clickaway'`. `v-model:isOpen` is `isOpen` and the `update:isOpen` emit, with `false`, sent with a close for a timeout or Escape - not for a click away, which closes an uncontrolled snackbar neither. Without `isOpen` it keeps its own state from `defaultOpen`, as on the web.
- `transition` is a Vue component that takes `isShown` and emits `exited` (`Grow`, `Fade`, `Slide`, ...). Default: `Grow`.
- `data-*` and `aria-*` attributes go on the `status`, the element that is announced; `class` and `style` on the root, as the web's `className` and `style`.
- `useAutoHide(params)` is the web's hook as a composable: the clock, with `pause` and `resume`.
- On a server it renders nothing: the body it teleports to is not known.
