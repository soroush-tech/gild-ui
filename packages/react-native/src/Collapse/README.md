# Collapse

Opens and closes its content by its height - or, horizontal, its width - as in `@gild-ui/react`. The size it moves to is the content's, as it is laid out, and a content that grows while open is followed. Closed, it keeps `collapsedSize`, and is hidden from touch and the screen reader when that is nothing. A user who asked for less motion (the system's reduce motion setting) sees it change at once, and the callbacks still fire. **Client component.**

```tsx
import { Collapse } from '@gild-ui/react-native/Collapse'

;<Collapse isShown={isOpen}>
  <Typography>Content that opens and closes.</Typography>
</Collapse>
```

Same props, slots (`root`, `wrapper`, `inner`) and owner state as the [web's](../../../react/src/Collapse/README.md). `theme.components.Collapse` styles the slots and sets the defaults of `orientation`, `collapsedSize`, `timeout`, `easing` and `shouldAppear`.

## React Native

- The size changes at once, and the platform animates the change of the root's frame with the layout transition of the motion driver of the styling engine (react-native-reanimated), over the time and easing of the move: no size moves frame by frame. Without the driver the change is drawn at once, with no warning. What follows the `Collapse` moves at once; an app animates it by spreading `useLayoutTransition` of `@gild-ui/react-native/motion` on an animated view of react-native-reanimated around it.
- The wrapper reports the size of its content as it is laid out (`onLayout`), and the root's size is a number: the collapsed size closed, the content's open. Until the content is first laid out, an open root has the size of its content.

- Horizontal, the root lays its content out in a row, so the wrapper keeps the width of its content.
- `collapsedSize` is a number of points, or a length the engine reads (`'40px'`).
- The callbacks (`onEnter` ... `onExited`) are told of the native view of the root, not of an `HTMLElement`.
- Closed with no collapsed size, the root takes no touch (`pointerEvents: 'none'`) and is `aria-hidden`: a phone has no `visibility`.
- `className` and `data-*` are accepted and not used (`data-testid` is `testID`); `style` and `slotProps` take entries of the engine's `StyleSheet`.
