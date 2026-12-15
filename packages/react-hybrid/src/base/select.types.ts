/**
 * The value of this platform, from one for each: what a component gives one platform alone (a prop, an
 * element), as the `web` and `native` parts of a style do for its looks.
 */
export type Select = <T>(choices: { web: T; native: T }) => T
