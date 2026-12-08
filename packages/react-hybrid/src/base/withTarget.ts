import type { WithTarget } from './withTarget.types'

/**
 * An event of the same kind as `event` (a React event's own, or a DOM event) whose `target` and
 * `currentTarget` are `target`: a clone, so the original event's own target is not touched.
 */
export const withTarget: WithTarget = <E>(event: object, target: object) => {
  const native = (event as { nativeEvent?: Event }).nativeEvent ?? (event as Event)
  const clone = new (native.constructor as typeof Event)(native.type, native)
  Object.defineProperty(clone, 'target', { writable: true, value: target })
  Object.defineProperty(clone, 'currentTarget', { writable: true, value: target })
  return clone as E
}
