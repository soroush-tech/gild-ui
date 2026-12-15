import type { SharedStyleValue } from '../engine/styleEngine'

// The declaration of the seam that places an element by a percent that follows a gesture: its web file
// and its `.native` file are both annotated with these types.

/** A percentage: `'40%'`. */
export type Percent = `${number}%`

/** A percent as a style reads it: a live value of the engine on the web, the percentage on a phone. */
export type LivePercent = Percent | SharedStyleValue<Percent>

/**
 * A percent (`40` is `'40%'`) for a style that follows a gesture, a slider's thumb or its track. On the
 * web it is a live value of the engine: the style that holds it is one class whatever the percent is,
 * so a drag writes no rule, and the value changes before the browser paints. On a phone it is the
 * percentage itself, which a style takes as it is (a live value there needs the animated entry).
 */
export type UseLivePercent = (percent: number) => LivePercent
