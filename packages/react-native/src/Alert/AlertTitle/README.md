# AlertTitle

The title of an `Alert`, as in `@gild-ui/react`: the first line of its message, in a heavier weight. **Client component** (the platform has no server).

```tsx
import { Alert, AlertTitle } from '@gild-ui/react-native/Alert'

;<Alert severity="success">
  <AlertTitle>Saved</AlertTitle>
  Your changes are live.
</Alert>
```

Same props, slot (`root`) and owner state as the [web's](../../../../react/src/Alert/AlertTitle/README.md).

## React Native

- It is a platform `Text` on a line of its own, in the semi-bold weight, with the color, size and line height of the `Alert` it sits in (a phone's text does not inherit them from a view); outside an alert it has the theme's text.
- `className` and `data-*` but `data-testid` (as `testID`) are accepted and ignored.
