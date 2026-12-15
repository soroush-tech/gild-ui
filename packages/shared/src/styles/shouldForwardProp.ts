// The filters of the props a styled element forwards, for every platform. A component's filter blocks
// its own props and the style props; whether a name is an attribute of an element at all is the
// platform's to say (React's names, Vue's, a phone's), so each platform's `styled` passes its own test
// as the second argument. Called without one, every name the component does not block is forwarded.
export { props } from '@soroush.tech/styled-system/should-forward-prop'

/** Whether a platform's element takes a prop of this name. */
export type AttributeTest = (prop: string) => boolean

/** A component's filter: the names it blocks, and the platform's test of the rest. */
export type ShouldForwardProp = (prop: string, isAttribute?: AttributeTest) => boolean

const everyName: AttributeTest = () => true

/** The filter that blocks `blocked` and forwards the rest that the platform's test passes. */
export const createShouldForwardProp = (blocked: readonly string[]): ShouldForwardProp => {
  const names = new Set(blocked)
  return (prop, isAttribute = everyName) => !names.has(prop) && isAttribute(prop)
}
