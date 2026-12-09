# MenuItem

A row of a list, as in `@gild-ui/react`, in one of two roles: an option of `Select`'s listbox (`<li role="option">`), whose selection, highlight and density `Select` gives it, or, inside a [`MenuList`](../Menu/README.md), a menu row - a `menuitem` (or `menuitemradio` / `menuitemcheckbox`, ticked when `selected`) with a leading icon column, its label and a trailing shortcut, chosen by a click, Enter or Space. A row's `note` is its tooltip and its description, a row with a submenu opens it beside itself as it takes the focus, and a row may have a control of its own beside it.

```vue
<script setup lang="ts">
import { MenuList } from '@gild-ui/vue/Menu'
import { MenuItem } from '@gild-ui/vue/MenuItem'
import { Icon } from '@gild-ui/vue/Icon'
</script>

<template>
  <MenuList aria-label="File" @select="run">
    <MenuItem value="open" shortcut="Control+O">
      <template #startIcon><Icon name="folder" size="sm" /></template>
      Open...
    </MenuItem>
    <MenuItem value="share" disabled note="Coming later">Share...</MenuItem>
    <MenuItem value="wrap" role="menuitemcheckbox" :selected="isWrapped">Wrap lines</MenuItem>
  </MenuList>
</template>
```

Same props, slots (`root`, `check`, `startIcon`, `label`, `shortcut`, `submenuIcon`, `entry`, `secondaryAction`) and owner state as the [web's](../../../react/src/MenuItem/README.md); the markup is the web's for the same props.

## Vue

- The label is the default slot. `startIcon`, `shortcut`, `submenu`, `emptyLabel` and `secondaryAction` (`ReactNode` props of the web) are slots of the same names; `shortcut` and `emptyLabel` are props of text too, and a `shortcut` of text is also the row's `aria-keyshortcuts`.
- A `submenu` slot makes the row open a submenu; a slot that renders nothing is an empty one, which shows `emptyLabel`.
- `onClick` is the `click` event, sent when a menu row is chosen (a click, Enter or Space), and `onSelect` the `select` event of an option, with its `value`.
- `as` takes a tag name or a Vue component. Other `data-*` and `aria-*` attributes go on the row.
