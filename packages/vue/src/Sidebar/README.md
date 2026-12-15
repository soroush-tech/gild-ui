# Sidebar

A collapsible vertical icon rail, as in `@gild-ui/react`: collapsed, it shows icon-only `SidebarItem`s; open, each item's label appears next to its icon, rendered away from the anchored edge. It is a `nav` landmark and needs an `aria-label`. `layout="stacked"` makes it a navigation rail (each label under its icon, always shown), and `hasPanel` gives it a second column holding the selected item's content.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Sidebar, SidebarItem } from '@gild-ui/vue/Sidebar'

const isOpen = ref(false)
const panel = ref('directory')
</script>

<template>
  <Sidebar aria-label="Editor panels" :is-open="isOpen" has-panel bg="paper">
    <SidebarItem
      icon="folder"
      label="Directory"
      :is-selected="panel === 'directory'"
      @select="panel = 'directory'"
    >
      <FileTree />
    </SidebarItem>
    <SidebarItem icon="terminal" label="Terminal" @select="panel = 'terminal'" />
  </Sidebar>

  <Sidebar aria-label="Primary" layout="stacked">
    <SidebarItem
      :as="RouterLink"
      to="/"
      icon="home"
      label="Home"
      aria-current="page"
      :aria-pressed="undefined"
    />
  </Sidebar>
</template>
```

Same props, slots (`Sidebar`: `root`, `rail`, `panel`; `SidebarItem`: `root`, `pill`) and owner states as the web's ([Sidebar](../../../react/src/Sidebar/Sidebar/README.md), [SidebarItem](../../../react/src/Sidebar/SidebarItem/README.md)); the markup is the web's for the same props.

## Vue

- The rail's content is the default slot of `Sidebar`; `panel` (a `ReactNode` prop of the web) is a slot of the same name, a panel rendered in place, which takes the place of `hasPanel`.
- `panelProps` takes the attributes of the panel's `Flex` in Vue's form (`class`, `style`, `as`, ...); its `id` and element stay the rail's.
- A `SidebarItem`'s content is its default slot: shown instead of the label while the rail is open, or, under `hasPanel`, teleported into the panel while the item is selected (`Portal`). The panel is named after the selected item's `label`.
- `onSelect` is the `select` emit (`@select`), sent after `click` on a press; neither fires while `disabled`.
- An item with `href` renders an anchor; `as` takes a tag or a router's link component. Mark the current page with `aria-current="page"` and `:aria-pressed="undefined"`.
- `SidebarContext` is an injection key: a computed value of the rail's state, which `SidebarItem` injects.
- A `SidebarItem` renders two roots (its row, and the teleport of its panel content): its template ref's `$el` is not its element; reach the row by its `aria-label`.
