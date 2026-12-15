# Alert

An inline message with a severity, written once for the web and a phone: the entry
`@gild-ui/react-hybrid/Alert` has the `Alert` - an icon, the message, an action and a close control - and the
`AlertTitle`, the first line of its message in a heavier weight. `role="alert"` is announced at once;
`"status"`, politely. Every text is yours - the message, and the close control's name (`closeLabel`) - no
built-in English. Client component.

```tsx
import { Alert, AlertTitle } from '@gild-ui/react-hybrid/Alert'

;<Alert severity="success" onClose={dismiss} closeLabel="Dismiss">
  <AlertTitle>Saved</AlertTitle>
  Your changes are live.
</Alert>
```

The props, slots and owner states of the web's [Alert](../../../react/src/Alert/) family. Each member's
README has its props and what a phone does with them:

- [Alert](./Alert/README.md): the message, its severity, its icon, action and close control.
- [AlertTitle](./AlertTitle/README.md): the title of an `Alert`.
