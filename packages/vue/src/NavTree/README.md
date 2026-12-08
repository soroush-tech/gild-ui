# NavTree

A tree of links to the pages of a site, as in `@gild-ui/react`: its `NavGroup`s, each with its `NavLink`s, and any link of its own. It is plain markup - links and lists, nothing that needs JavaScript - so it is in the server-rendered page and works with scripts off. A group that folds is a native `details`. The current page is a pill of the tree's color; a hovered link is a wash of it.

```vue
<script setup lang="ts">
import { NavGroup, NavLink, NavTree } from '@gild-ui/vue/NavTree'
</script>

<template>
  <nav aria-label="Documentation">
    <NavTree>
      <NavGroup>
        <template #label>Get started</template>
        <NavLink href="/install/">Installation</NavLink>
        <NavLink href="/usage/" is-current>Usage</NavLink>
      </NavGroup>
      <NavGroup is-collapsible is-open>
        <template #label>Components</template>
        <NavLink href="/components/button/">Button</NavLink>
        <NavLink href="/components/tabs/">
          Tabs
          <template #note>v2</template>
        </NavLink>
      </NavGroup>
      <NavLink href="https://github.com/soroush-tech" is-external>Source</NavLink>
    </NavTree>
  </nav>
</template>
```

Same props, slots (`NavTree`: `root`; `NavGroup`: `root`, `label`, `list`; `NavLink`: `root`, `label`, `note`) and owner states as the web's ([NavTree](../../../react/src/NavTree/NavTree/README.md), [NavGroup](../../../react/src/NavTree/NavGroup/README.md), [NavLink](../../../react/src/NavTree/NavLink/README.md)); the markup is the web's for the same props.

## Vue

- `NavTree` takes every `Flex` prop and `color`, and gives the color to its links (`provide`); its content is the default slot. It has no role of its own: put it in a landmark you name - a `nav` with an `aria-label`, or the panel of a `Sidebar`.
- `NavGroup`'s name is the `label` slot (a `ReactNode` prop of the web): a heading (`h2`) that names its `section`, or the `summary` of a `details` with `is-collapsible`. Each node of the default slot - a `v-for` too - is put in a list item of its list. `is-open` opens a collapsible group; the reader can still fold it, and a change of the prop opens or closes it.
- `NavLink`'s name is the default slot and its note the `note` slot (a `ReactNode` prop of the web). It is an `a`, or a router's link component through `as` (`:as="RouterLink"`, with its `to`); `href` is still the address the web's link has. `is-current` marks it `aria-current="page"` and fills it; `is-external` opens it in a tab of its own, `noopener noreferrer`, with an arrow after it, and `target` and `rel` of its own win.
- `onClick` and the other listeners are Vue listeners (`@click`), given to the root.
