# Breadcrumbs

The trail of links from a site's root to the current page, as in `@gild-ui/react`: a `nav` landmark named by `aria-label`, its crumbs an ordered list with a separator between two; past `maxItems` the trail collapses to its first and last crumbs and a button that shows them all, after which the focus moves to the trail's first link. **Server-renderable**; the button's expansion runs in the browser.

The crumbs are yours - a `Link` for each ancestor, and the current page as `Typography` or a `Link` marked `aria-current="page"`. The trail lays them out, separates and collapses them; it styles none of them, so a router's link drops in as a crumb.

```vue
<script setup lang="ts">
import { Breadcrumbs } from '@gild-ui/vue/Breadcrumbs'
import { Link } from '@gild-ui/vue/Link'
import { Typography } from '@gild-ui/vue/Typography'
</script>

<template>
  <Breadcrumbs aria-label="Breadcrumb" expandLabel="Show path" :maxItems="4">
    <Link href="/" underline="hover" color="inherit">Home</Link>
    <Link href="/catalog" underline="hover" color="inherit">Catalog</Link>
    <Typography aria-current="page">Lamps</Typography>
  </Breadcrumbs>
</template>
```

Same props, slots (`root`, `list`, `item`, `separator`, `collapsed`, `collapsedIcon`) and owner state as the [web's](../../../react/src/Breadcrumbs/README.md); the markup is the web's for the same props. `theme.components.Breadcrumbs` styles the slots and sets the defaults of `separator`, `maxItems`, `itemsBeforeCollapse`, `itemsAfterCollapse`, `expandLabel` and `color`.

## Vue

- The crumbs are the default slot: each element or component is a crumb, a fragment (`v-for`) gives each of its own, and text and comments are left out, as the web keeps only elements.
- A `separator` of text is a prop (`separator=">"`); any other content is the `separator` slot. An icon separator is mirrored right to left.
- The icon of the button is the `collapsedIcon` slot (the web's `slots.collapsedIcon`), in place of `more_horiz`.
- It is a `Typography`: `color`, `as` (`nav` by default) and the style props are its; the trail's type is `typography`. `class`, `data-*`, `aria-*` and the listeners go on the root.
