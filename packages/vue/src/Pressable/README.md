# Pressable

An unstyled clickable surface, as in `@gild-ui/react`: button semantics - keyboard activation, focus ring, disabled state - with none of a button's looks, so it wraps any content without changing its layout. `feedback` dims the content or tints the surface while it is held.

```vue
<script setup lang="ts">
import { Pressable } from '@gild-ui/vue/Pressable'
</script>

<template>
  <Pressable feedback="highlight" aria-label="Open the card" @click="open">
    <Card />
  </Pressable>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/Pressable/README.md); the markup is the web's for the same props. It renders a `div` with `role="button"`, a tab stop and Enter / Space activation; `as="button"` is a native button, and `href` an anchor, which need none of it.

## Vue

- The content is the default slot; `class` is the class.
- `click`, `keydown` and `keyup` are its emits (`@click`, `@keydown`, `@keyup`). `click` is not sent while it is disabled; on a shimmed element Enter presses it on keydown and Space on keyup, as a native button does.
- `as` takes a tag name or a Vue component.
- `disabled` is a boolean: `<Pressable disabled>` is disabled. A shimmed element says it with `aria-disabled` and leaves the tab order.
- `feedback`, `color` and `activeOpacity` fall back on `theme.components.Pressable.defaultProps`, then on the theme defaults.
- The style props (`m`, `p`, `width`, ...) are attributes in camelCase.
