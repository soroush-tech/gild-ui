# Badge

A count or a dot anchored over another element, as in `@gild-ui/react`: `badgeContent`, `max`, `variant` (`standard`, `dot`), `color`, `isHidden`, `shouldShowZero`, `anchorOrigin` (mirrored right to left), `overlap`, `badgeLabel`, and the slots `root`, `badge` and `label`. The badge is hidden from assistive technology; `badgeLabel` is what is heard, and describes the one element it sits over. **Server-renderable.**

```vue
<script setup lang="ts">
import { Badge } from '@gild-ui/vue/Badge'
</script>

<template>
  <Badge :badgeContent="unread" badgeLabel="unread messages" color="primary">
    <button>Inbox</button>
  </Badge>
  <Badge variant="dot" :anchorOrigin="{ vertical: 'bottom', horizontal: 'start' }">
    <span>Status</span>
  </Badge>
</template>
```

Same props, slots and owner state as the [web's](../../../react/src/Badge/README.md); the markup is the web's for the same props.

## Vue

- What the badge sits over is the default slot (`children` of the web). When it is one element or component, the label is added to its `aria-describedby`.
- `badgeContent` is a prop, a number or a string, not a slot: Badge reads it to show `max+` and to hide a zero.
- `isHidden` and `shouldShowZero` are booleans (`<Badge is-hidden>`); `class` is the class of the root.
- The space props (`m`, `mx`, ...) are attributes in camelCase.
