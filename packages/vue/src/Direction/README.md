# Direction

An area in a direction of its own, as a Vue component: a canvas, a map or a code sample in a right-to-left page, or one quote in the other language. Renders as `<div dir="...">` whose class has `display: contents`, so it takes no space and changes no layout. **Server-renderable**: `renderToString` gives its markup.

```vue
<script setup lang="ts">
import { Direction } from '@gild-ui/vue/Direction'
</script>

<template>
  <Direction dir="ltr">
    <pre>const total = price * quantity</pre>
  </Direction>
</template>
```

The same component as the web's `Direction` of `@gild-ui/react/Direction`, described with right to left in [the engine docs](../../../react/docs/engine.md#right-to-left).

## Props

| Prop  | Type             | What it is                                                     |
| ----- | ---------------- | -------------------------------------------------------------- |
| `dir` | `'ltr' \| 'rtl'` | Required. The direction of what it holds: its `dir` attribute. |

The content is the default slot.

## How the direction works

- **The page's direction is the `dir` attribute of `<html>`**, which the app writes (`<html dir="rtl">`); the browser picks each rule by the nearest element that has one. `Direction` is that element for its area.
- **With `rtl()` given to `configure`** (`@gild-ui/vue/engine`), every class holds both directions, so the components inside a `Direction` are laid out in its direction with no new class. Without the plugin, only what is written with logical properties or `dir({ ltr, rtl })` follows it.
- **It has no context**: it works the same on the server and in the browser, and an app may wrap itself in one instead of writing `dir` on `<html>`.
