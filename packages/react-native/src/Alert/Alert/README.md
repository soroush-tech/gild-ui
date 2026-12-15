# Alert

An inline message with a severity, as in `@gild-ui/react`: an icon, the message, an optional `AlertTitle`, an action and a close control. `role="alert"` is announced at once; `"status"`, politely. Every text is yours - the message, and the close control's name (`closeLabel`) - no built-in English. **Client component** (the platform has no server).

```tsx
import { Alert, AlertTitle } from '@gild-ui/react-native/Alert'

;<Alert severity="success" onClose={dismiss} closeLabel="Dismiss">
  <AlertTitle>Saved</AlertTitle>
  Your changes are live.
</Alert>
```

Same props, slots (`root`, `icon`, `message`, `action`, `closeButton`) and owner state as the [web's](../../../../react/src/Alert/Alert/README.md). This is its own implementation of the same props, for its text.

## React Native

- The root is a row of the platform `View`: the icon, the message (the room left) and the action, at the end (`marginStart: 'auto'`), in the colors of the severity: a tint of its `main` (15%), its `main` filled, or a border of it.
- A phone's text takes its color only from a text around it, so the alert hands its text to its parts: a string of the message or of the action is drawn as a platform `Text` in the alert's color (`text.initial`, or the severity's `contrastText` when filled), at `theme.fontSizes[1]` and the base line height, and an `AlertTitle` in it reads the same. An element of yours draws its own text.
- The icon is the severity's, drawn in its `main` (the `contrastText` when filled) at 1.25 times the text, and hidden from the screen reader; `icon={false}` draws none.
- The close control is a platform `Pressable` with `role="button"` and `closeLabel` as its `aria-label`; it is less opaque until a finger holds it (the web's hover). `onClose` is called with the press event.
- `role` is the platform's, and the alert is a live region: `aria-live` is `'assertive'` for `'alert'` and `'polite'` for `'status'`.
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored.
