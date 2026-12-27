# LinearProgress

A linear progress bar, written once for the web and a phone: indeterminate, query or determinate, with a
buffer or a spinning segment, and the `progressbar` role and its values. Client component.

```tsx
import { LinearProgress } from '@gild-ui/react-hybrid/LinearProgress'

;<LinearProgress variant="determinate" value={30} buffer valueBuffer={60} round />
```

The props, slots (`root`, `track`, `dash`, `bar`, `traveler`, `segment`, `secondaryBar`) and owner state of the
[web's LinearProgress](../../../react/src/LinearProgress/README.md): `span`s on the web, painted with the
`currentColor` of the root.

## On a phone

- It is a view as wide as its container and `thickness` high, that says `role="progressbar"`, `aria-label`
  (`Loading`) and, when determinate, `aria-valuenow`, `aria-valuemin` and `aria-valuemax`. Each part is a
  view, styled through its slot.
- The bars move as the web's do, on the motion driver of `configure({ animated })`: the indeterminate and
  query bars, the spinning segment, and a new value or buffer, which eases the transform of its bar.
  Without the driver nothing moves, and the engine warns in development that the move is dropped. A user
  who asked for less motion sees them stand still.
- A bar of a value is as wide as the track and scaled to the value from the track's start edge (`scaleX`; the
  web shifts it), so a new value lays nothing out again on a frame: from the right in a right-to-left app
  that swaps left and right, as a bar of its width grew. The buffer bar is scaled to `valueBuffer` the same
  way. With `disableTransition` both follow their value at once, on the web and on a phone.
- A phone has no `currentColor`: each part is painted with the colour of the palette, and `inherit` is the
  colour its frame gives its content (a button's text colour), else `theme.text.initial`.
- The dotted, moving edge of a buffer (a gradient on the web) is the track, `theme.control.track` as on the web, under the `dash` slot.
- On the web the shift of a determinate bar is now in its class, before the theme's looks and
  `slotProps.bar.style`, where it was a style of its own: `slotProps.bar.style` still wins over it.
- `className` and `data-*`: as for [View](../View/README.md).
