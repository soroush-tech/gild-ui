import type { WithTarget } from './withTarget.types'

/**
 * The event of a press, or of a screen reader's action, with `target` and `currentTarget` as an input's
 * would be: a phone's control has no input to read them from.
 */
export const withTarget: WithTarget = <E>(event: object, target: object) =>
  ({ ...event, target, currentTarget: target }) as E
