# AppBar

The bar at the top of a screen, as in `@gild-ui/react`: a platform `View` across the width with the background of `color` (`theme.background`), the padding of `size` (`theme.sizes`), the shadow of `elevation` (`4` by default), the stacking order of `theme.zOrder.appBar` and `position`. **Client component** (the platform has no server).

```tsx
import { AppBar } from '@gild-ui/react-native/AppBar'
import { Typography } from '@gild-ui/react-native/Typography'

;<AppBar color="paper" flexDirection="row" alignItems="center">
  <Typography variant="h6">Title</Typography>
</AppBar>
```

Same props, slot (`root`) and owner state as the [web's](../../../react/src/AppBar/README.md). This is its own implementation of the same props, for the shadow and the position.

## React Native

- **The safe area is the app's.** The engine's binding for phones has no safe-area insets, so AppBar does not pad itself below a notch or the status bar: place it inside the app's safe-area view, or give it the top inset as `pt` from the app's safe-area library.
- `elevation` is the platform's shadow, as [Paper's](../Paper/README.md) is: the iOS shadow props and Android's `elevation`.
- `position="fixed"` is `absolute` (placed against its parent, the screen) and `sticky` is `relative` (it stays where the flow puts it, above a scroll view); `absolute`, `relative` and `static` are the platform's own.
- `blur` is accepted and ignored: a phone has no backdrop filter.
- The font size of `size` belongs to the text inside it, which takes its own (a phone's text does not inherit from a `View`).
- `theme.components.AppBar` applies; `theme.components.Flex` and `View` do not, as the root is one platform `View`.
- `aria-*`, `role`, `data-testid` (as `testID`), `className` and `data-*`: as for [View](../View/README.md).
