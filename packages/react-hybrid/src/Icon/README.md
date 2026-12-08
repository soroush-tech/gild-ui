# Icon

A themeable icon from the registry, written once for the web and a phone. Client component.

```tsx
import { Icon } from '@gild-ui/react-hybrid/Icon'

;<Icon name="hub" color="primary" size="2rem" />
```

The props, icon names, slot (`root`) and owner state of the [web's Icon](../../../react/src/Icon/README.md):
an `svg` on the web, with `fill: currentColor` and the CSS `color` of `theme.text`. `icons` is the registry, each
icon a component that draws it with the props it is given.

## On a phone

- It is a view of the icon's size (`sm`, `md`, `lg` of the theme, a length in `px` or `rem`, or a number),
  hidden from the screen reader (`aria-hidden`), with the icon's drawing in it, as large as the view.
- The drawing is made with `react-native-svg`, an optional peer of this package: an app that uses `Icon`
  installs it (`npm install react-native-svg`); an app that does not needs nothing.
- A phone has no CSS colour to inherit: the drawing is given the colour of `theme.text[color]`, which its
  `currentColor` fill and strokes take, over the fill an icon's asset bakes in (a stroked icon keeps
  `fill="none"`). `color="inherit"` takes the colour of the frame around it (a button's, a chip's, an
  alert's), else the text's (`theme.text.initial`).
- `icons` draws with the same props on both platforms; the attributes of an `svg` element (`viewBox`,
  `strokeWidth`, ...) are the drawing's, and `aria-*`, `role` and `data-testid` (as `testID`) the view's.
- On the web the root's `fill` attribute is now `currentColor` (or `none` for a stroked icon) where the
  asset's own was, which the CSS `fill` always drew over: the icon looks the same.
- `className` and `data-*`: as for [View](../View/README.md).
