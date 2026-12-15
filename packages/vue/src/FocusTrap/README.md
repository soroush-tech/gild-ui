# FocusTrap

Keeps keyboard focus within its content while active, as `FocusTrap` of `@gild-ui/react` does: on activation it moves focus inside, cycles `Tab` / `Shift+Tab` at the boundaries, pulls focus back when it escapes, and restores focus to the previously focused element on deactivation. Used by `Modal`.

```vue
<script setup lang="ts">
import { FocusTrap } from '@gild-ui/vue/FocusTrap'
</script>

<template>
  <FocusTrap :isEnabled="open">
    <button>First</button>
    <button>Last</button>
  </FocusTrap>
</template>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/FocusTrap/README.md); the markup is the web's: a `<div tabindex="-1">` around the content, which takes the focus when there is nothing else to focus. The trap itself is the one of the web, shared.

## Vue

- The content is the default slot; `class` is the class of the wrapper, and `aria-*`, `data-*` and listeners go to it.
- `isEnabled` is `true` unless it is given; the other options are `true` when they are not given. A change of one releases the trap and traps again with the new options, as the web's effect does.
- Focus is restored when the trap is released: when `isEnabled` turns `false`, and when it unmounts.
- `tabindex` is the trap's own, `-1`: one given to it is not used.
