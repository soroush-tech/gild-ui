# LinearProgress

A linear progress bar, as in `@gild-ui/react`: indeterminate, query, determinate, with a buffer or a spinning segment, and the `progressbar` role and its values. **Client component.**

```tsx
import { LinearProgress } from '@gild-ui/react-native/LinearProgress'

;<LinearProgress variant="determinate" value={30} buffer valueBuffer={60} round />
```

Same props, slots and owner state as the [web's](../../../react/src/LinearProgress/README.md).

## React Native

- It is a `View` as wide as its container and `thickness` high, that says `role="progressbar"`, `aria-label` (`Loading`) and, when determinate, `aria-valuenow`, `aria-valuemin` and `aria-valuemax`. Each part (`track`, `bar`, ...) is a `View`, styled through its slot.
- The bars move as the web's do, on the motion driver of the styling engine: the indeterminate and query bars, the spinning segment, and a new value or buffer, which eases the transform of its bar. Without the driver nothing moves, and the engine warns in development that the move is dropped. A user who asked for less motion (the system's reduce motion setting) sees it stand still.
- A bar of a value is as wide as the track and scaled to the value from the track's start edge (`scaleX`; the web shifts it), so a new value lays nothing out again on a frame: from the right in a right-to-left app that swaps left and right, as a bar of its width grew. The buffer bar is scaled to `valueBuffer` the same way. With `disableTransition` both follow their value at once, as on the web.
- A phone has no `currentColor`: each part is painted with the color of the palette (`inherit` is `theme.text.initial`).
- The dotted edge of a buffer (a gradient on the web) is the track, `theme.control.track` as on the web, under the `dash` slot.
- `className` and `data-*` are accepted and ignored; `data-testid` is `testID`.
