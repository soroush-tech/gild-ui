# Quote

A `View` with a 2px primary border on the side its text starts, as in `@gild-ui/react`: the left, the right right to left. For quotations, terminal readouts and the blockquotes of markdown. **Client component** (the platform has no server).

```tsx
import { Quote } from '@gild-ui/react-native/Quote'
import { Typography } from '@gild-ui/react-native/Typography'

;<Quote pl={2}>
  <Typography>Simplicity is prerequisite for reliability.</Typography>
</Quote>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/Quote/README.md), the props of [View](../View/README.md). This is its own implementation of the same props, for the border.

## React Native

- The web's `border-inline-start` is the platform's `borderStartWidth` and `borderStartColor`, which `Direction` mirrors right to left, with or without the `rtl()` plugin.
- The style props of `View` resolve against the theme to real values.
- `theme.components.Quote` applies; `theme.components.View` does not, as the root is one platform `View`.
- `aria-*`, `role`, `data-testid` (as `testID`), `className` and `data-*`: as for [View](../View/README.md).
