# Alert

An inline message with a severity, as in `@gild-ui/react`: the entry `@gild-ui/react-native/Alert` has the `Alert` - an icon, the message, an action and a close control - and the `AlertTitle`, the first line of its message in a heavier weight. `role="alert"` is announced at once; `"status"`, politely. Every text is yours - the message, and the close control's name (`closeLabel`) - no built-in English. **Client component** (the platform has no server).

```tsx
import { Alert, AlertTitle } from '@gild-ui/react-native/Alert'

;<Alert severity="success" onClose={dismiss} closeLabel="Dismiss">
  <AlertTitle>Saved</AlertTitle>
  Your changes are live.
</Alert>
```

The same props, slots and owner states as the web's [Alert](../../../react/src/Alert/) family, drawn with the platform's views. Each member's README has its props and what a phone does differently:

- [Alert](./Alert/README.md): the message, its severity, its icon, action and close control.
- [AlertTitle](./AlertTitle/README.md): the title of an `Alert`.
