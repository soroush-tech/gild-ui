# Slide

Slides one child in from an edge of the window and back out, as in `@gild-ui/react`. Out, it is hidden from touch and the screen reader. A user who asked for less motion (the system's reduce motion setting) sees it change at once, and the callbacks still fire. **Client component.**

```tsx
import { Slide } from '@gild-ui/react-native/Slide'

;<Slide isShown={isOpen} direction="up">
  <View bg="paper" p={3}>
    ...
  </View>
</Slide>
```

Same props as the [web's](../../../react/src/Slide/README.md). The time and the easing come from `theme.transitions`.

## React Native

- The move runs on the motion driver of the styling engine (react-native-reanimated): a `View` of the transition's own, around the child, moves along one axis. Without the driver the change is drawn at once, and the engine warns in development that the move is dropped.
- Out, the view is a whole window away from its place toward `direction` (the window's height up or down, its width left or right), which is outside the window from wherever on the screen it sits. The web measures the exact distance as it starts; a phone does not read its layout while it renders.
- Right to left, `left` and `right` are mirrored by the `rtl()` plugin of `configure`, which flips every `translateX` under a right-to-left `Direction`.
- The child is drawn as it is: it holds no `ref` and takes no `style` from the transition, as it does on the web. The transition's `View` is in the layout in its place.
- The callbacks (`onEnter` ... `onExited`) are told of the native view of the transition's `View`, not of an `HTMLElement`.
- Out, the view takes no touch (`pointerEvents: 'none'`) and is `aria-hidden`: a phone has no `visibility`.
- Reduced motion is the system's setting (`AccessibilityInfo`): the move and its time are nothing, so the callbacks fire at once.
