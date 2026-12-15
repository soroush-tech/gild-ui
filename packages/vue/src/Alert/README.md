# Alert

An inline message with a severity, as in `@gild-ui/react`: the entry `@gild-ui/vue/Alert` has the `Alert` - an icon, the message, an action and a close control - and the `AlertTitle`, the first line of its message in a heavier weight. `role="alert"` is announced at once; `"status"`, politely. Every text is yours - the message, and the close control's name (`closeLabel`) - no built-in English. **Server-renderable.**

```vue
<script setup lang="ts">
import { Alert, AlertTitle } from '@gild-ui/vue/Alert'

const dismiss = () => {}
</script>

<template>
  <Alert severity="success" closeLabel="Dismiss" @close="dismiss">
    <AlertTitle>Saved</AlertTitle>
    Your changes are live.
  </Alert>
</template>
```

The same props, slots and owner states as the web's [Alert](../../../react/src/Alert/) family; the markup is the web's for the same props. Each member's README has its props and its Vue forms:

- [Alert](./Alert/README.md): the message, its severity, its icon, action and close control; the `close` event.
- [AlertTitle](./AlertTitle/README.md): the title of an `Alert`.
