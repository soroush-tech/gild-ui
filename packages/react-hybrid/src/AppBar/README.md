# AppBar

The bar at the top of a page or a screen, written once for the web and a phone: a `header` across the width,
in a background of the theme (`color`), with the shadow of its `elevation` (`4` by default) and the padding
and the text size of its `size`. Client component.

```tsx
import { AppBar } from '@gild-ui/react-hybrid/AppBar'

;<AppBar color="paper" position="sticky" top={0} flexDirection="row" alignItems="center">
  Gild UI
</AppBar>
```

The props, slot (`root`) and owner state of the [web's AppBar](../../../react/src/AppBar/README.md): a `Flex`
rendered as a `header`, with the `box-shadow` of `theme.shadows[elevation]` on the web.

## On a phone

- **The safe area is the app's.** The engine's binding for phones has no safe-area insets, so AppBar does not
  pad itself below a notch or the status bar: place it inside the app's safe-area view, or give it the top
  inset as `pt` from the app's safe-area library.
- It is one view with the style props of `View` and `Flex`, across the width, above the page
  (`theme.zOrder.appBar`; an explicit `zIndex` wins).
- `elevation` is the platform's shadow, as [Paper's](../Paper/README.md) is: the iOS shadow props and
  Android's `elevation`. `0` draws none.
- `position="fixed"` is `absolute` (placed against its parent, the screen) and `sticky` is `relative` (it stays
  where the flow puts it, above a scroll view); `absolute`, `relative` and `static` are the platform's own.
- `blur` is accepted and ignored: a phone has no backdrop filter.
- The text size of `size` reaches the texts inside it that have no size of their own (a string child, a text
  of yours), as the web's text inherits it; a `Typography` keeps its variant's. `@gild-ui/react-native` gave it
  to no text.
- `theme.components.AppBar` applies, and so do `theme.components.Flex` and `View`, below it, as on the web.
- `aria-*`, `role`, `data-testid` (as `testID`), `className` and `data-*`: as for [View](../View/README.md).
