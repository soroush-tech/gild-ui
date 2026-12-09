# Drawer

A panel that slides in from an edge of the window, as in `@gild-ui/react`. It is an HTML `popover`: a `DrawerToggle` opens it, and Escape or a click outside closes it - all without JavaScript, so it works on a prerendered page with scripts off. With JavaScript it can be controlled with `v-model:isOpen`, and it moves the focus in, traps Tab and locks the scroll of the page while open. **Server-renderable.**

```vue
<script setup lang="ts">
import { Drawer, DrawerToggle } from '@gild-ui/vue/Drawer'
</script>

<template>
  <DrawerToggle drawer="nav">Menu</DrawerToggle>
  <Drawer id="nav" anchor="left">
    <nav>...</nav>
  </Drawer>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/Drawer/README.md); the markup is the web's for the same props.

## Vue

- The content is the default slot, inside a `Paper` at `elevation` and a `FocusTrap`.
- `onClose` is the `close` emit, `(event, reason)` with `'escapeKey'` or `'dismiss'` (a click outside, its toggle), sent when the drawer closes by itself, not when `isOpen` closes it. `v-model:isOpen` is `isOpen` and the `update:isOpen` emit, with `false`, sent with each of those closes.
- `class`, `data-*` and `aria-*` attributes go on the panel (the `popover` element), with `style`.
- `DrawerToggle` is a `Button` with every prop, slot and listener of one, but `href`: `drawer` names the drawer's `id`, and `action` (`'toggle'`, `'show'` or `'hide'`) is what a click does to it. It writes them as the `popovertarget` and `popovertargetaction` attributes of the button.
- Without the Popover API (older browsers) the closed panel stays hidden, and `isOpen` does nothing, as on the web.
