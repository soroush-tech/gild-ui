# Skeleton

A placeholder while content loads, as in `@gild-ui/react`: the `text`, `circular` and `rectangular` shapes, the `pulse` and `wave` animations (or none), a size given or the size of its content. **Client component.**

```tsx
import { Skeleton } from '@gild-ui/react-native/Skeleton'

;<Skeleton variant="circular" width={40} height={40} />
```

Same props, slots and owner state as the [web's](../../../react/src/Skeleton/README.md).

## React Native

- It is a `View` filled with `theme.skeleton.base`, which shows on any surface, with the radius of its shape (`50%` for a circle) or `borderRadius` of the theme.
- The animations run on the motion driver of the styling engine. `pulse` is the web's fade. `wave` is a band of `theme.skeleton.highlight`, half the skeleton wide, that sweeps across it by a transform (from the right in a right-to-left app that swaps left and right): the web's gradient fixed to the page has no phone form. Without the driver nothing moves, and the engine warns in development that the move is dropped. A user who asked for less motion (the system's reduce motion setting) sees them stand still.
- A content is drawn invisible (`opacity: 0`) and gives the skeleton its size: a text is drawn by a `Text`, anything else by a `View`. With a content and no `width`, the skeleton is as wide as the content (`alignSelf: 'flex-start'`).
- An empty `text` skeleton with no `height` is one line high: an invisible space sets its height, as the web's does.
- `as` takes a tag of the base elements, as for [View](../View/README.md).
- `className` and `data-*` are accepted and ignored; `data-testid` is `testID`.
