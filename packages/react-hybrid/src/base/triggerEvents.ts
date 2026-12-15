import type { PointerEvent, SyntheticEvent } from 'react'
import { isTooltipKeyboardFocus } from '@gild-ui/shared/dom/tooltip'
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
 * The web's events: the mouse for hover, the keyboard's focus (`:focus-visible`) and its leaving, a
 * touch for a hold (`holdDelay` still to wait), a press with the mouse or a pen, a click for a tap,
 * and the pointer or the focus for engaging.
 */
export const useTriggerEvents: UseTriggerEvents = (intents, { holdDelay = 0 } = {}) => {
  const { onKeyboardFocus, onHold, onHoldEnd, onMousePress, onEngage } = intents
  const handlers: Record<string, Handler | undefined> = {
    onMouseEnter: each(intents, 'onHoverStart', 'onEngage'),
    onMouseLeave: each(intents, 'onHoverEnd', 'onRelease'),
    onFocus:
      onKeyboardFocus || onEngage
        ? (event) => {
            onEngage?.(event)
            if (isTooltipKeyboardFocus(event.target)) onKeyboardFocus?.(event)
          }
        : undefined,
    onBlur: each(intents, 'onFocusLeave', 'onRelease'),
    // A press of an element that does nothing of its own (a disabled control's wrapper) is a tap.
    onClick: intents.onTap,
    onTouchStart: onHold && ((event) => onHold(event, holdDelay)),
    onTouchEnd: onHoldEnd,
    onTouchCancel: onHoldEnd,
    // A touch is a hold, which a press that starts would close as it starts.
    onPointerDown:
      onMousePress &&
      ((event) => {
        if ((event as PointerEvent).pointerType !== 'touch') onMousePress(event)
      }),
  }
  return Object.fromEntries(Object.entries(handlers).filter(([, handler]) => handler))
}

/** Any element of the page takes the mouse, the focus and a touch. */
export const isTriggerTarget: IsTriggerTarget = () => true
