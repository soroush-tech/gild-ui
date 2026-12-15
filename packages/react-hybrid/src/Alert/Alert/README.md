# Alert

An inline message with a severity, written once for the web and a phone: an icon, the message, an optional
`AlertTitle`, an action and a close control named by `closeLabel`. `role="alert"` is announced at once,
`"status"` politely. Client component.

```tsx
import { Alert, AlertTitle } from '@gild-ui/react-hybrid/Alert'

;<Alert severity="success" onClose={dismiss} closeLabel="Close">
  <AlertTitle>Saved</AlertTitle>
  Your changes are live.
</Alert>
```

The props, slots (`root`, `icon`, `message`, `action`, `closeButton`) and owner state of the
[web's Alert](../../../../react/src/Alert/Alert/README.md).

## On a phone

- The root is a row of views: the icon, the message (the room left) and the action, at the end
  (`marginInlineStart: 'auto'`), in the colours of the severity: a tint of its `main` (15%), its `main`
  filled, or a border of it.
- The texts of the alert take its colour (`text.initial`, or the severity's `contrastText` when filled), its
  size (`theme.fontSizes[1]`), its font and its base line height from the alert's scope, as the web's inherit
  them: a string of the message or of the action is drawn as a text in them, and so is an `AlertTitle` or a
  text of yours with no type of its own. `@gild-ui/react-native` gave them to the strings and the title only.
- The icon is the severity's, drawn in its `main` (the `contrastText` when filled) a quarter larger than the
  text; `icon={false}` draws none.
- The close control is the platform's pressable, a button named by `closeLabel`; it is less opaque until a
  finger holds it (the web's hover). `onClose` is called with the press event.
- `role` is the platform's, and the alert is a live region: `aria-live` is `'assertive'` for `'alert'` and
  `'polite'` for `'status'`. **The web is given the same `aria-live`**, which its `role` implies already, and
  its icon box is `aria-hidden` on both platforms (the web's `@gild-ui/react` hides only its own icon).
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored.
