# Motion

`@gild-ui/react/motion` is how an app animates: the builders of the styling engine's motion package, its hooks, and `keyframes`. An app never imports the engine's packages; everything it needs to animate is here.

```ts
import {
  animation,
  keyframes,
  transition,
  spring,
  stagger,
  easeOut,
  useInView,
  useMotionValue,
  useSpringValue,
} from '@gild-ui/react/motion'
```

## Animate `transform` and `opacity`

Animate `transform` and `opacity` only. The browser moves them on the compositor, with no layout and no paint for each frame; `left`, `width`, `height`, `margin` or `top` make the page lay itself out on every frame and stutter on a slow device. Move a thing with `translate`, grow it with `scale`, and fade it with `opacity`.

## The builders: plain style objects

`keyframes`, `animation()`, `transition()`, the easings (`easeOut`, `easeInOut`, `spring()`, `cubicBezier()`, ...) and `stagger()` return plain values and style objects. They need no React, so a **server component** uses them, and the CSS is in the first HTML.

```tsx
import { styled } from '@gild-ui/react'
import { View } from '@gild-ui/react/View'
import { animation, easeOut, keyframes, transition } from '@gild-ui/react/motion'

const rise = keyframes({
  from: { opacity: 0, transform: 'translateY(8px)' },
  to: { opacity: 1, transform: 'none' },
})

const Card = styled(View)({
  // a loop or an entrance: one @keyframes rule, no JavaScript per frame
  ...animation({ keyframes: rise, duration: 300, easing: easeOut, fill: 'both' }),
  // a change of a value: the browser eases it
  ...transition({ property: 'transform', duration: 150 }),
})
```

- `animation({ keyframes, duration, easing?, delay?, iterations?, direction?, fill? })` gives the `animation-*` longhands. A visitor who asked for less motion gets the end state at once (`reduce: 'end'`, the default); `reduce: 'none'` leaves it to your style.
- `transition({ property, duration, easing?, delay? })` gives the `transition` of one property; `transitions([...])` joins several. A visitor who asked for less motion gets no transition.
- A number for a duration or a delay is milliseconds.
- `keyframes` is the same as `@gild-ui/react/keyframes`: a function of the theme gets the theme's tokens, as in `styled`.

Never write a `transition:` or an `animation:` string by hand: the builders write the reduced-motion block for you.

## The hooks: a value that moves every frame

A value that follows a drag, a spring, the scroll or the pointer goes in a value of the engine, not in a style: a new style value for each frame would add a CSS rule for each frame. The hooks make such a value; a style reads it as a CSS variable, so the class never changes and each frame writes one variable.

```tsx
'use client'

import { useRef } from 'react'
import { View } from '@gild-ui/react/View'
import { useInView } from '@gild-ui/react/motion'

export function Seen() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref)
  return (
    <View ref={ref} data-testid="seen">
      {isInView ? 'In view' : 'Not yet'}
    </View>
  )
}
```

The hooks are `useMotionValue` (a value you set), `useSpringValue` (a value that follows another with a spring), `useTransformValue` (a value worked out of others), `useAnimate` (animations started from code, stopped when the component unmounts), `useInView` (whether an element is in view) and `useToggle` (an on/off state for `on('toggle')`). They are hooks: call them from a **client component**. A server component may import the entry for its builders; the hooks reach it as references of a client module, and it never calls them.

An animation that starts with `on('enter')` needs code in the browser where the native `timeline-trigger` is missing (Safari, Firefox). A server component that uses it renders that code with it, so on a Next.js page where only server components use `on('enter')` the animation plays when the element is scrolled to. `observeInView()` of this entry is still the way for a plain element given a class, for `useStyle` and for global styles: call it once in a client component (an effect of the layout).

For a value that changes after the first render but not every frame (a determinate progress, a position after a click), keep it in one CSS variable with `useStyleValue` of the root and let `transition()` ease it.
