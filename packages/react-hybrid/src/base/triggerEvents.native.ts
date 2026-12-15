import type { SyntheticEvent } from 'react'
import type { IsTriggerTarget, TriggerIntents, UseTriggerEvents } from './triggerEvents.types'

type Handler = (event: SyntheticEvent) => void

/** Each intent of `names` given, called in order with the event: one handler, or none when none is given. */
const each = (intents: TriggerIntents, ...names: (keyof TriggerIntents)[]): Handler | undefined => {
  const given = names.flatMap((name) => (intents[name] ? [intents[name] as Handler] : []))
  if (given.length === 0) return undefined
  return (event) => {
    for (const intent of given) intent(event)
  }
}

/**
 * A phone's events: a pointer device's hover (`onHoverIn`/`onHoverOut`), the long press for a hold
 * (after `delayLongPress`: nothing more to wait), the press for a tap, and a finger down and up for
 * engaging, on a pressable (`onPressIn`/`onPressOut` with a long press, `onTouchStart`/`onTouchEnd` of
 * any view without). A phone has no keyboard focus and no mouse press.
 */
export const useTriggerEvents: UseTriggerEvents = (intents, { holdDelay = 0 } = {}) => {
  const { onHold, onTap } = intents
  const isPressable = onHold !== undefined || onTap !== undefined
  const fingerDown = each(intents, 'onEngage')
  const fingerUp = each(intents, 'onHoldEnd', 'onRelease')
  const handlers: Record<string, unknown> = {
    onHoverIn: each(intents, 'onHoverStart'),
    onHoverOut: each(intents, 'onHoverEnd'),
    onLongPress: onHold && ((event: SyntheticEvent) => onHold(event, 0)),
    delayLongPress: onHold && holdDelay,
    onClick: onTap,
    ...(isPressable
      ? { onPressIn: fingerDown, onPressOut: fingerUp }
      : { onTouchStart: fingerDown, onTouchEnd: fingerUp, onTouchCancel: fingerUp }),
  }
  return Object.fromEntries(Object.entries(handlers).filter(([, handler]) => handler !== undefined))
}

/** A phone's child takes a hold and a tap only when it is pressable itself. */
export const isTriggerTarget: IsTriggerTarget = (props) =>
  typeof props.onClick === 'function' || typeof props.onPress === 'function'
