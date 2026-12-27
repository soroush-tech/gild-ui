# CircularProgress

A circular progress indicator, written once for the web and a phone: indeterminate, or the arc of `value`
between `min` and `max`, with the `progressbar` role and its values. Client component.

```tsx
import { CircularProgress } from '@gild-ui/react-hybrid/CircularProgress'

;<CircularProgress variant="determinate" value={60} showTrack />
```

The props, slots (`root`, `track`, `circle`) and owner state of the
[web's CircularProgress](../../../react/src/CircularProgress/README.md): a `span` holding an `svg` on the web.

## On a phone

- It is a view of its `size` (a number, or a length in `px` or `rem`) that says `role="progressbar"`,
  `aria-label` (`Loading`) and, when determinate, `aria-valuenow`, `aria-valuemin` and `aria-valuemax`, with
  the ring drawn in it.
- The ring is drawn with `react-native-svg`, an optional peer of this package: an app that uses
  `CircularProgress` installs it (`npm install react-native-svg`); an app that does not needs nothing.
- The view turns as the web's does, on the motion driver of `configure({ animated })`: while indeterminate,
  or determinate and `spinning`, with `easing`. Without the driver it stands still, and the engine warns in
  development that the move is dropped. A user who asked for less motion sees it stand still.
- A phone has no `currentColor` to inherit: the ring is given the colour of the palette, and `inherit` is the
  colour its frame gives its content (a button's text colour), else `theme.text.initial`. The track ring
  is `theme.control.track`, as on the web.
- The dash of the indeterminate ring keeps its length (`disableShrink` is how it always looks), and a new
  value's arc is drawn at once (`disableTransition` is how it always looks): those animations are of the
  drawing, which the motion driver does not run.
- `theme.components.CircularProgress` and `slotProps` style the root; the `track` and `circle` slots are
  shapes of the drawing, which take no style on a phone.
- On the web the ring's paint (`stroke`, `fill`, the dash) is now also given as attributes, which its CSS
  draws over: it looks the same.
- `className` and `data-*`: as for [View](../View/README.md).
