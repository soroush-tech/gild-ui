# Tabs

A row of tabs, as in `@gild-ui/react`, with `Tab`, `TabContext`, `TabList`, `TabPanel` and `TabScrollButton`. By default a `tablist`: one tab in the page's tab order, the arrow keys of its orientation (mirrored right to left), Home and End moving between its tabs past the disabled ones, Enter or Space choosing (or moving focus choosing, with `shouldSelectOnFocus`). With `as="nav"` it is a navigation of links or buttons, its current tab marked `aria-current="page"`. Looks: `underline` (an indicator under the selected tab), `boxed`, `enclosed` and `tonal`. A row whose tabs don't fit scrolls with a button at each end (`overflowBehavior="scroll"`), or lists the tabs that don't fit whole in a menu at its end (`overflowBehavior="menu"`). A closable tab (`closeLabel`) closes from its button, a middle click or Delete. `TabContext` holds the value for a `TabList` and the `TabPanel`s beside it, so the tabs and their panels can sit apart and stay linked (`aria-controls`, `aria-labelledby`).

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@gild-ui/vue/Button'
import { Tab, TabContext, TabList, TabPanel, Tabs } from '@gild-ui/vue/Tabs'

const section = ref<string | number | null>('overview')
const file = ref<string | number | null>('a.ts')
const close = (value: string | number) => {
  // Remove the tab, and choose the next one: the app's.
}
</script>

<template>
  <TabContext v-model="section">
    <TabList aria-label="Sections">
      <Tab value="overview" label="Overview" />
      <Tab value="specs" label="Specs" />
    </TabList>
    <TabPanel value="overview">The overview.</TabPanel>
    <TabPanel value="specs">The specs.</TabPanel>
  </TabContext>

  <Tabs
    v-model="file"
    variant="enclosed"
    overflow-behavior="menu"
    overflow-label="More files"
    @tab-close="close"
  >
    <Tab value="a.ts" label="a.ts" close-label="Close" />
    <Tab value="b.ts" close-label="Close">
      <template #label><em>b.ts</em></template>
    </Tab>
    <template #endContent><Button size="sm">New</Button></template>
  </Tabs>
</template>
```

Same props, slots (`root`, `list`, `indicator`, `startContent`, `endContent`, `scrollButton`, `overflowButton`, `overflowClose` of `Tabs`; `root`, `label`, `icon`, `contextMenuButton`, `close` of `Tab`; `root` of `TabPanel` and `TabScrollButton`) and owner states as the [web's](../../../react/src/Tabs/Tabs/README.md); the markup is the web's for the same props. The ids that link a tab to its panel, the tab a key moves to, the tabs that fit, the indicator's place and the scrolling of the row are `@gild-ui/shared`'s.

## Vue

- The tabs are the default slot of `Tabs` (or `TabList`): `Tab`s, also from a `v-for` or a `<template>`. A child that renders nothing (`v-if`) is no position, as on the web; a `Tab` without `value` takes its position.
- `v-model` holds the value of `Tabs` and of `TabContext` (`modelValue`, `update:modelValue`); `value` still works, `null` meaning none, and `defaultValue` starts an uncontrolled one. The callbacks are events: `change` with the chosen value, and `tabClose` with a closable tab's (`Tabs`, `TabList`); `click` (`Tab`, `TabScrollButton`).
- `startContent` and `endContent` (`Tabs`), and `label` and `icon` (`Tab`) are slots. `label` is also a prop of text; the overflow menu shows a tab's label, or its icon when it has none.
- A tab's menu is data, as on the web: `contextMenuItems` takes the rows `Menu` and `ContextMenu` take as `items` (a row's label, icon, shortcut and empty label are Vue's nodes), and `contextMenuLabel` names it and is its button's tooltip. Its button beside the tab is the pointer's, hidden from assistive technology; Shift+F10 or the context-menu key opens it from the focused tab; the row draws it after its `tablist`. In the menu of the tabs that don't fit, the tab's row opens it as a submenu, whose first row chooses the tab. Something to show that is not a control (a badge) goes in the `label` slot.
- `slots: { scrollButton }` takes a Vue component in place of `TabScrollButton`, given its props and a `click` listener.
- The template ref of `Tabs` exposes `updateIndicator()` and `updateOverflow()`, the web's `action`.
- `id`, `data-*` and `aria-*` attributes of `Tabs` go to the `tablist` (to the `nav` itself in a navigation); `class`, `style` and the space props stay on the root. A `Tab`'s `data-*` and `aria-*` go to the tab, its `class` to its box.
