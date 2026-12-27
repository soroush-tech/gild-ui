# CircularProgress

A circular progress indicator, as in `@gild-ui/react`: indeterminate or determinate (the arc of `value` between `min` and `max`), with the `progressbar` role and its values. **Client component.**

```tsx
import { CircularProgress } from '@gild-ui/react-native/CircularProgress'

;<CircularProgress variant="determinate" value={60} showTrack />
```

Same props, slots and owner state as the [web's](../../../react/src/CircularProgress/README.md).

## React Native

- It is a `View` of its `size` (a number, or a length in `px` or `rem`) that says `role="progressbar"`, `aria-label` (`Loading`) and, when determinate, `aria-valuenow`, `aria-valuemin` and `aria-valuemax`, with the ring drawn in it.
- The view turns as the web's does, on the motion driver of the styling engine: while indeterminate, or determinate and `spinning`, with `easing`. Without the driver it stands still, and the engine warns in development that the move is dropped. A user who asked for less motion (the system's reduce motion setting) sees it stand still.
- The ring is drawn with `react-native-svg`, an optional peer of this package: an app that uses `CircularProgress` installs it (`npm install react-native-svg`); an app that does not needs nothing.
- A phone has no `currentColor`: the ring is given the color of the palette (`inherit` is `theme.text.initial`), and the track ring `theme.control.track`, as on the web.
- The dash of the indeterminate ring keeps its length (`disableShrink` is how it always looks), and a new value's arc is drawn at once (`disableTransition` is how it always looks): those animations are of the drawing, which the motion driver does not run.
- `theme.components.CircularProgress` and `slotProps` style the root; the `track` and `circle` slots are shapes of the drawing, which take no style.
- `className` and `data-*` are accepted and ignored; `data-testid` is `testID`.
