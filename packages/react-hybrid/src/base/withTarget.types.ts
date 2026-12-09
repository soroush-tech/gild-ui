/**
 * An event with `target` (and `currentTarget`) in place of its own: what a form library reads from a
 * control's change, as it reads an input's. `E` is the type the listener is declared with.
 */
export type WithTarget = <E = unknown>(event: object, target: object) => E
