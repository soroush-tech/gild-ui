# View

The layout primitive of `@gild-ui/react`, drawn by the platform `View`. **Client component** (the platform has no server).

```tsx
import { View } from '@gild-ui/react-native/View'

;<View bg="paper" p={2} borderRadius="md" aria-label="Card" />
```

Same props, slots (`root`) and owner state as the [web's](../../../react/src/View/README.md). One source, shared with the web.

## React Native

- Style props resolve against the theme to real values (`p={2}` is `padding: 16`).
- `aria-*` and `role` reach the native view. `data-testid` is `testID`.
- `className` and other `data-*` are accepted and ignored.
- `cursor`, `order` and the CSS-only values (`position: fixed`, grids, `span`) have no native form; the platform ignores them.
- `style` takes entries of the `StyleSheet` of `@gild-ui/react-native`.
