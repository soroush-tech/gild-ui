# Link

A text link, as in `@gild-ui/react`: an `<a>` with the props of `Typography`, in the accent text color of the theme, with `underline` (`always`, `hover` or `none`). `target="_blank"` adds `rel="noopener noreferrer"` unless `rel` is given. **Server-renderable.**

```vue
<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { Link } from '@gild-ui/vue/Link'
</script>

<template>
  <Link href="https://example.com" target="_blank">Docs</Link>
  <Link :as="RouterLink" to="/profile" underline="hover">Profile</Link>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/Link/README.md); the markup is the web's for the same props.

## Vue

- The text is the default slot; `class` is the class.
- `as` takes the element it renders: `'a'` by default, or a router's link component (`RouterLink`), which is given the classes of the link and the attributes (`to`, ...). It is the one prop the web's `Link` does not have.
- Listeners (`@click`) go to the element.
- `underline` falls back on `theme.defaults.linkUnderline`, and `color` on `theme.defaults.accentTextColor`.
