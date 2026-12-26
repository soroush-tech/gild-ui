# Grow

Grows one child in from three quarters of its size, fading as it does, and shrinks it out, written once for the web and a phone. Out, it is hidden. A user who asked for less motion sees it change at once, and the callbacks still
fire. Client component.

```tsx
import { Grow } from '@gild-ui/react-hybrid/Grow'

;<Grow isShown={isOpen}>
  <View bg="paper" p={3}>
    ...
  </View>
</Grow>
```

The props of the [web's Grow](../../../react/src/Grow/README.md). The time and the easing come from
`theme.transitions`.

## On the web

- The child itself moves, with no element around it: it holds a `ref` and takes a `style`. A component of
  this package takes the move as an entry of its `style`, after its own; an element of the page (`<div>`)
  as a class, after its `className`. **Change from `@gild-ui/react`:** an element of the page took an inline
  `style` there.
- Out, it is `visibility: hidden` and takes no pointer (`pointer-events: none`).

## On a phone

- The move runs on the motion driver of the styling engine: pass `animated` of `@gild-ui/react-hybrid/animated` to `configure`. Without it the change is drawn at once, and the engine warns in development that the move is dropped. The web runs it with CSS and needs nothing.
- A view of the transition's own, around the child, moves its opacity and its scale: the child is drawn as it is, holds no
  `ref` from the transition and takes no `style` from it. That view is in the layout in the child's place, so
  a child that relies on its parent (`flex={1}`, `position="absolute"`) is laid out against the view.
- The callbacks (`onEnter` ... `onExited`) are told of the native view around the child, not of an
  `HTMLElement`.
- Out, the view takes no touch (`pointerEvents: 'none'`) and is `aria-hidden`: a phone has no `visibility`.
- While it moves, the view and what it holds are drawn as one picture (`needsOffscreenAlphaCompositing`),
  so a fade takes the shadow of a raised surface inside it along: Android fades a view's content with its
  opacity but not an elevation's shadow.
- Reduced motion is the system's setting: the move and its time are nothing, so the callbacks fire at once.
