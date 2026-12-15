# Alert

An inline message with a severity, as in `@gild-ui/react`: an icon, the message, an optional `AlertTitle`, an action and a close control. `role="alert"` is announced at once; `"status"`, politely. Every text is yours - the message, and the close control's name (`closeLabel`) - no built-in English. **Server-renderable.**

```vue
<script setup lang="ts">
import { Alert, AlertTitle } from '@gild-ui/vue/Alert'
import { Button } from '@gild-ui/vue/Button'

const dismiss = () => {}
</script>

<template>
  <Alert severity="success" closeLabel="Dismiss" @close="dismiss">
    <AlertTitle>Saved</AlertTitle>
    Your changes are live.
    <template #action><Button variant="text">Undo</Button></template>
  </Alert>
</template>
```

Same props, slots (`root`, `icon`, `message`, `action`, `closeButton`) and owner state as the [web's](../../../../react/src/Alert/Alert/README.md); the markup is the web's for the same props. `theme.components.Alert` styles the slots and sets the defaults of `severity`, `variant`, `closeLabel`, `role` and `borderRadius`.

## Vue

- The message is the default slot (`children` of the web); `icon` and `action` are slots of the same names.
- `:icon="false"` draws no icon, as `icon={false}` does on the web; the `icon` slot draws one of yours in place of the severity's.
- `onClose` is the `close` listener (`@close`), called with the click's `MouseEvent`: with one, the alert shows its close control.
- `class`, `data-*` and `aria-*` attributes and the listeners go on the root; the space props (`m`, `px`, ...) are attributes in camelCase.
