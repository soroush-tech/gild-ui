import type { TransitionStyleContext } from '@gild-ui/shared/styles/Transition'
import { transition, transitions, type SharedStyleObject } from '../engine/styleEngine'

/**
 * The style of a transition that moves `properties`: `style` (what it draws where it is now), moved over
 * the context's time and easing, and, while out, hidden: it takes no touch on either platform, and on the
 * web no focus either (`visibility: hidden`, which a phone does not have: its view is hidden from the
 * screen reader instead). The motion is `transitions()` of `@umber-style/motion`, which a phone's binding
 * reads into the same longhands as the web.
 */
export const motionStyle = (
  properties: readonly string[],
  { status, duration, easing }: TransitionStyleContext,
  { web, ...style }: SharedStyleObject
): SharedStyleObject => {
  const isOut = status === 'exited'
  return {
    ...transitions(properties.map((property) => transition({ property, duration, easing }))),
    ...style,
    ...(isOut && { pointerEvents: 'none' }),
    web: { ...web, ...(isOut && { visibility: 'hidden' }) },
  }
}

/**
 * A motion key that eases nothing, for the object style of a part whose transition is a style of its
 * props: named there, it makes a phone's binding draw an animated view from the first render, so the part
 * does not mount again (and warn) the first time its transition shows. The style after it writes the real
 * one. The web has no such thing to name.
 */
export const namesMotion: SharedStyleObject = {
  native: transition({ property: 'none', duration: 0 }),
}
