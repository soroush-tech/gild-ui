# Menu

A trigger and the `MenuList` it opens, as in `@gild-ui/react`, with `MenuList`, `MenuDivider`, `MenuItems` and `ContextMenu`. The menu is not modal: no focus trap, no scroll lock, nothing laid over the page. The list is placed `position: fixed` in the window under the trigger (`align`, mirrored right to left), flipped above it for want of room, while it stays in the menu's own box in the page. The list owns the keyboard: the arrow keys, Home and End move between its rows, skipping disabled ones, and typing jumps to a row by its label. Escape or a chosen row closes it and gives the focus back to the trigger; focus leaving it closes it where it went. A row with a submenu opens it beside itself. `ContextMenu` opens the list at the pointer on a right-click of its target, or at the focused element on the context-menu key or Shift+F10.

```vue
<script setup lang="ts">
import { Menu, MenuDivider } from '@gild-ui/vue/Menu'
import { MenuItem } from '@gild-ui/vue/MenuItem'
import { Button } from '@gild-ui/vue/Button'
</script>

<template>
  <Menu @select="run">
    <template #trigger><Button>Edit</Button></template>
    <MenuItem value="cut" shortcut="Ctrl+X">Cut</MenuItem>
    <MenuItem value="copy" shortcut="Ctrl+C">Copy</MenuItem>
    <MenuDivider />
    <MenuItem>
      Share
      <template #submenu>
        <MenuItem value="link">Copy link</MenuItem>
      </template>
    </MenuItem>
  </Menu>
</template>
```

Same props, slots (`root`, `paper`, `list`; `ContextMenu`'s own) and owner states as the [web's](../../../react/src/Menu/Menu/README.md); the markup is the web's for the same props. Where a list opens, the rows a key moves to and type-ahead are `@gild-ui/shared`'s.

## Vue

- `trigger` (`Menu`) and `target` (`ContextMenu`) are slots: their first element or component, which is given `aria-haspopup`, `aria-expanded` and `aria-controls` (the trigger) and the listeners that open it, merged with its own.
- The rows are the default slot, or `items`, the rows as data (a label of text or a vnode).
- `emptyLabel` is a prop of text and a slot of the same name for anything else.
- The callbacks are events: `open`, `close` (`(event, reason)`), `step`, `select` (with the row's `value`) and `keydown`. `isOpen` is controlled, and `v-model:isOpen` (`update:isOpen`) follows it; `ContextMenu` sends `update:isOpen` with `false` as it asks to close. `step` and its `preventDefault()` of Left and Right happen only when it has a listener, as the web's `onStep`.
- `MenuListContext` is the injection key of the list a row sits in, and `useMenuListContext()` reads it in `setup` (a computed ref, or `null`).
- `data-*` and `aria-*` attributes go to the `role="menu"` list; `class` and `style` stay on the root.
