# Skeleton

A placeholder while content loads, written once for the web and a phone: the `text`, `circular` and
`rectangular` shapes, the `pulse` and `wave` animations (or none), a size given or the size of its content.
Client component.

```tsx
import { Skeleton } from '@gild-ui/react-hybrid/Skeleton'

;<Skeleton variant="circular" width={40} height={40} />
```

The props, slots (`root`, `content`) and owner state of the [web's Skeleton](../../../react/src/Skeleton/README.md):
a `span` filled with `theme.skeleton.base` on the web.

## On a phone

- It is a view filled with `theme.skeleton.base`, which shows on any surface, with the radius of its shape
  (`50%` for a circle) or `borderRadius` of the theme.
- The animations run on the motion driver of `configure({ animated })`. `pulse` is the web's fade. `wave` is a
  band half the skeleton wide that sweeps across it by a transform (from the right in a right-to-left app
  that swaps left and right): the web's gradient fixed to the page has no phone form. The band is twelve
  slices of `theme.skeleton.highlight`, each as opaque as the gradient is over it, so it fades in and out
  at its edges as the web's does. Without the driver nothing moves, and the engine warns in development that the
  move is dropped. A user who asked for less motion sees them stand still.
- A content is drawn unseen (`opacity: 0`) and gives the skeleton its size; a text in it is drawn in a text.
  With a content and no `width`, the skeleton is as wide as the content (`alignSelf: 'flex-start'`).
- An empty `text` skeleton with no `height` is one line high: an unseen space sets its height.
- `className` and `data-*`: as for [View](../View/README.md).

## Changes on the web

- The line of an empty `text` skeleton is an unseen `span` holding a no-break space, on both platforms, where the
  web drew it with `&:empty::before`; it is one line high as before.
- With `animation="wave"` the skeleton holds one more `span`, the phone's band and its slices, hidden
  (`display: none`).
