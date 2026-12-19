import type { SharedStyleValue } from '../engine/styleEngine'

// The declaration of the seam that gives a style a number that changes often: its web file and its
// `.native` file are both annotated with these types.

/** A number as a style reads it: a live value of the engine on the web, the number on a phone. */
export type LiveNumber = number | SharedStyleValue<number>

/**
 * A number for a style that changes often, a progress's offset. On the web it is a live value of the
 * engine, a CSS variable that holds the number with no unit: the style that holds it is one class
 * whatever the number is, so a new value writes no rule, and the value changes before the browser
 * paints. On a phone it is the number itself.
 */
export type UseLiveNumber = (value: number) => LiveNumber
