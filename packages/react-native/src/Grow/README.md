# Grow

Grows one child in from three quarters of its size, fading as it does, and shrinks it out, as in `@gild-ui/react`. Out, it is hidden from touch and the screen reader. A user who asked for less motion (the system's reduce motion setting) sees it change at once, and the callbacks still fire. **Client component.**

```tsx
import { Grow } from '@gild-ui/react-native/Grow'

;<Grow isShown={isOpen}>
  <View bg="paper" p={3}>
    ...
  </View>
</Grow>
```

Same props as the [web's](../../../react/src/Grow/README.md). The time and the easing come from `theme.transitions`.

## React Native

- The move runs on the motion driver of the styling engine (react-native-reanimated): a `View` of the transition's own, around the child, moves its opacity and its scale. Without the driver the change is drawn at once, and the engine warns in development that the move is dropped.
- The child is drawn as it is: it holds no `ref` and takes no `style` from the transition, as it does on the web. The transition's `View` is in the layout in its place.
- The callbacks (`onEnter` ... `onExited`) are told of the native view of the transition's `View`, not of an `HTMLElement`.
- Out, the view takes no touch (`pointerEvents: 'none'`) and is `aria-hidden`: a phone has no `visibility`.
- Reduced motion is the system's setting (`AccessibilityInfo`): the move and its time are nothing, so the callbacks fire at once.
