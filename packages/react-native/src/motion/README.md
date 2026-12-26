# motion

How a React Native app animates: the builders of the styling engine's motion package (`animation`, `transition`, `spring`, `stagger`, the easings), its hooks for phones (`useMotionValue`, `useSpringValue`, `useTransformValue`, `useAnimate`, `useInView`, `useToggle`, `useScrollProgress`, `useTimelineProgress`, `useLayoutTransition`) and `keyframes`. An app never imports the engine's packages; everything it needs to animate is here. **Client component** (the platform has no server).

The hooks run on `react-native-reanimated` and `react-native-worklets`, optional peers: install both to import this entry, and give the motion driver to `configure` so a style's `transition()` and `animation()` run too.

```sh
npm install react-native-reanimated react-native-worklets
```

```tsx
import { configure } from '@gild-ui/react-native/engine'
import { animated } from '@gild-ui/react-native/animated'

configure({ serverTheme: themes.light, animated })
```

```tsx
import { styled } from '@gild-ui/react-native'
import { View } from '@gild-ui/react-native/View'
import { animation, easeOut, keyframes, transition } from '@gild-ui/react-native/motion'

const fadeIn = keyframes({ from: { opacity: 0 }, to: { opacity: 1 } })

const Card = styled(View)({
  ...animation({ keyframes: fadeIn, duration: 300, easing: easeOut, fill: 'both' }),
  ...transition({ property: 'transform', duration: 150 }),
})
```

The same builders as the web's `@gild-ui/react/motion`, described in [the motion docs](../../../react/docs/motion.md).

## Animate `transform` and `opacity`

Animate `transform` and `opacity` only: the animation library runs them on the UI thread with no new layout. A width, a height or a margin lays the screen out on every frame. Never write a `transition` or an `animation` value by hand: `animation()` and `transition()` write them, and the block for a user who asked for less motion.

## React Native

The hooks are the phone's, and some take other arguments than the web's:

- **`useInView(options?)`** gives `{ isInView, props }`: spread `props` (a `ref` of the animation library and `onLayout`) on a view of the platform, since a component of this package types its `ref` as the web's element; the web's `useInView(ref)` gives a boolean. Give it `scroll` from `useScrollProgress()` for a view inside a scroll view.
- **`useMotionValue`, `useSpringValue` and `useTransformValue`** give shared values of the animation library: put one in a style as it is. `useTransformValue(compute)` runs `compute` on the UI thread, so it is a worklet (`'worklet'` first) that reads `.value`.
- **`useScrollProgress()`** and **`useTimelineProgress(timeline, scroll, range?)`** are a phone's alone: the offset and progress of an animated scroll view, and a scroll or view timeline read from it.
- **`useLayoutTransition({ duration, easing?, delay?, isOptional?, prop? })`** gives the props that make the platform animate a change of layout, for a size a style changes at once: spread them on each view whose frame changes, the one that gets the new size and the ones it moves. A changed `duration`, `easing` or `delay` gives a new transition. It takes the transition from the motion driver given to `configure`, and gives no props without one (with a development warning, unless `isOptional: true`). On a `View` or a `Flex` of this package, whose `layout` is the page frame, pass `prop: 'layoutTransition'`: the hook returns its value under that name, and the platform view is given it as `layout`.

- **`useStyleValue`** of `@gild-ui/react-native` keeps a value in a style too; with the motion driver it is a shared value, and a style's `transition()` does not ease it: set it with `useAnimate`, or use `useSpringValue`.
