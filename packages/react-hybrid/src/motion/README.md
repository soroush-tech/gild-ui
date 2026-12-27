# motion

How an app of the web and a phone animates from one source: the builders of the styling engine's motion package (`animation`, `transition`, `spring`, `stagger`, the easings), its hooks of one shape on both platforms (`useMotionValue`, `useSpringValue`, `useTransformValue`, `useAnimate`, `useInView`, `useToggle`, `useScrollProgress`, `useTimelineProgress`, `useLayoutTransition`) and `keyframes`. An app never imports the engine's packages; everything it needs to animate is here. **Client component** for the hooks; the builders and `keyframes` return plain style objects and names.

```tsx
import { styled } from '@gild-ui/react-hybrid'
import { View } from '@gild-ui/react-hybrid/View'
import { animation, easeOut, keyframes, transition } from '@gild-ui/react-hybrid/motion'

const fadeIn = keyframes({ from: { opacity: 0 }, to: { opacity: 1 } })

const Card = styled(View)({
  ...animation({ keyframes: fadeIn, duration: 300, easing: easeOut, fill: 'both', reduce: 'none' }),
  ...transition({ property: 'transform', duration: 150 }),
})
```

The same builders as the web's `@gild-ui/react/motion`, described in [the motion docs](../../../react/docs/motion.md).

## One shape on both platforms

A hook returns the same thing on the web and on a phone, so one component runs on both:

- **`useMotionValue(initial)`** (a number or a percentage), **`useSpringValue(source, { stiffness, damping, mass })`** and **`useTransformValue(compute)`** give a value with `get()` (and `set()` for the first), never `.value`: put it in a style as it is. On the web it is a CSS variable of the element; on a phone, a shared value of the animation library.
- **`useTransformValue(compute)`** runs `compute` on a phone's UI thread: start it with the `'worklet'` directive, read values with `get()`, and call only `get()`, `Math.*` and worklets of the same file. The lint rule `umber-style/hybrid-transform` of `pnpm lint` holds it, and the web warns once in development when the directive is missing.
- **`useAnimate()`** gives `animate(value, to, { duration, delay?, easing? })`, which returns `{ stop, finished }`.
- **`useInView(options?)`** gives `{ isInView, props }`: spread `props` on the element to watch. Give it `scroll` from `useScrollProgress()` for an element inside a scroll view.
- **`useScrollProgress()`** gives the `ref`, `onScroll`, `offset` and `progress` of a scroll view, and **`useTimelineProgress(timeline, scroll, range?)`** a scroll or view timeline read from it. The web runs both in JavaScript, and reads no layout when they are set up: a `view()` timeline measures its element in the next frame, so its progress is 0 for that first frame; a page that is for the web only does better with a timeline in its style (`@gild-ui/react/motion`).
- **`useLayoutTransition({ duration, easing?, delay?, isOptional?, prop? })`** gives the props that make a phone animate a change of layout, for a size a style changes at once: spread them on each element whose frame changes, the one that gets the new size and the ones it moves. The web's are none, and its style moves the size (a transition of a grid track). A changed `duration`, `easing` or `delay` gives a new transition. A phone takes the transition from the motion driver given to `configure`, and gets no props without one (with a development warning, unless `isOptional: true`). On a `View` or a `Flex` of this package, whose `layout` is the page frame, pass `prop: 'layoutTransition'`: the hook returns its value under that name, and the platform view is given it as `layout`.

## On a phone

The hooks run on `react-native-reanimated` and `react-native-worklets`, optional peers: install both to call them on a phone, and give the motion driver to `configure` so a style's `transition()` and `animation()` run too.

```sh
npm install react-native-reanimated react-native-worklets
```

```tsx
import { animated } from '@gild-ui/react-hybrid/animated'
import { configure } from '@gild-ui/react-hybrid/engine'

configure({ serverTheme: themes.light, animated })
```

## Animate `transform` and `opacity`

Animate `transform` and `opacity` only, on both platforms: the browser and the animation library run them with no new layout. A width, a height or a margin lays the page or the screen out on every frame. Never write a `transition` or an `animation` value by hand: `animation()` and `transition()` write them, and the block for a user who asked for less motion.
