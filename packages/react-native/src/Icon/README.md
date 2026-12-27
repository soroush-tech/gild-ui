# Icon

A themeable icon from the registry, as in `@gild-ui/react`: `name`, `color`, `size`. The icons are the web's, written once for every platform. **Client component.**

```tsx
import { Icon } from '@gild-ui/react-native/Icon'

;<Icon name="hub" color="primary" size="lg" />
```

Same props, icon names and theme slot (`root`) as the [web's](../../../react/src/Icon/README.md).

## React Native

- It is a `View` of the icon's size (`sm`, `md`, `lg` of the theme, a length in `px` or `rem`, or a number), hidden from the screen reader (`aria-hidden`), with the icon's drawing in it.
- The drawing is made with `react-native-svg`, an optional peer of this package: an app that uses `Icon` installs it (`npm install react-native-svg`); an app that does not needs nothing.
- A phone has no CSS to win over the fill an icon's asset bakes in: the drawing is given the color of the theme as its `fill` (a stroked icon keeps `fill="none"`) and as its `color`, which its `currentColor` strokes take.
- A phone's view inherits no color, so `color="inherit"` is a real color: the color of the text of a component around it that has one of its own (a `Fab`'s contrast color, so the icon of a `Fab` or a `FabMenu` reads on its fill), else the color of the text, `theme.text.initial`.
- `icons` is the registry as components that draw an icon with the props they are given (`viewBox`, `width`, `color`, ...).
- `className` and `data-*` are accepted and ignored; `data-testid` is `testID`. The attributes of an `svg` element (`viewBox`, `strokeWidth`, ...) have no effect on the view.
