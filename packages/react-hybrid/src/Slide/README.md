# Slide

Slides one child in from an edge of the window and back out, written once for the web and a phone. Out,
it is hidden. A user who asked for less motion sees it change at once, and the callbacks still fire.
Client component.

```tsx
import { Slide } from '@gild-ui/react-hybrid/Slide'

;<Slide isShown={isOpen} direction="up">
  <View bg="paper" p={3}>
    ...
  </View>
</Slide>
```

The props of the [web's Slide](../../../react/src/Slide/README.md). The time and the easing come from
`theme.transitions`.

## On both platforms

- **Change from `@gild-ui/react`:** out, the child is a whole window away from its place toward `direction`
  (the window's height up or down, its width left or right), which is outside the window from wherever it
  sits. The web measured the exact distance to the edge as the move started; a whole window is the rule of
  a phone, which does not read its layout while it renders. On the web a child near the edge now travels
  farther, so it moves faster over the same time. The window's size is followed as it changes.
- Right to left, `left` and `right` are mirrored by the `rtl()` plugin of `configure`, on both platforms,
  under a right-to-left `Direction` (or page). **Change from `@gild-ui/react`:** the web read the direction
  of the page itself; an app that is right to left now configures `rtl()`, as it does for every other style
  that has a side.

## On the web

- The child itself moves, with no element around it: it holds a `ref` and takes a `style`. A component of
  this package takes the move as an entry of its `style`, after its own; an element of the page as a class.
- On a server, and while the page hydrates, the window has no size: the child, out, is hidden, and its
  offset comes with the first render in the browser.

## On a phone

- The move runs on the motion driver of the styling engine: pass `animated` of
  `@gild-ui/react-hybrid/animated` to `configure`. Without it the change is drawn at once, and the engine
  warns in development that the move is dropped.
- A view of the transition's own, around the child, moves along one axis: the child is drawn as it is and
  holds no `ref` from the transition. That view is in the layout in the child's place.
- The callbacks (`onEnter` ... `onExited`) are told of the native view around the child.
- Out, the view takes no touch (`pointerEvents: 'none'`) and is `aria-hidden`: a phone has no `visibility`.
- While it moves, the view and what it holds are drawn as one picture (`needsOffscreenAlphaCompositing`),
  so a fade takes the shadow of a raised surface inside it along: Android fades a view's content with its
  opacity but not an elevation's shadow.
- Reduced motion is the system's setting: the move and its time are nothing, so the callbacks fire at once.
