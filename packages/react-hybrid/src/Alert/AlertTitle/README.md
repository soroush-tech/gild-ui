# AlertTitle

The title of an `Alert`, written once for the web and a phone: the first line of its message, in a heavier
weight. Client component.

```tsx
import { Alert, AlertTitle } from '@gild-ui/react-hybrid/Alert'

;<Alert severity="success">
  <AlertTitle>Saved</AlertTitle>
  Your changes are live.
</Alert>
```

The props, slot (`root`) and owner state of the [web's AlertTitle](../../../../react/src/Alert/AlertTitle/README.md).

## On a phone

- It is the platform's text on a line of its own, in the semi-bold weight, with the colour, size, font and
  line height of the `Alert` it sits in (from the alert's scope, as the web's inherits them); outside an alert
  it has the theme's text.
- **On the web it is a `span` shown as a block**, where `@gild-ui/react` renders a `div`: a phone draws a
  `div` as a view, which holds no text. It looks the same.
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored.
