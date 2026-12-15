'use client'

import { useCallback, useContext, useEffect, useRef, useState, type SyntheticEvent } from 'react'
import {
  createTooltipDelays,
  getThemeTooltipGroup,
  type TooltipDelays,
} from '@gild-ui/shared/dom/tooltip'
import { useDismiss, useTriggerEvents } from '../../base'
import { useTheme } from '../../engine/styleEngine'
import { TooltipGroupContext } from '../TooltipGroupContext'

type TooltipEvent = Event | SyntheticEvent

export interface UseTooltipParams {
  /** Whether it is shown: `undefined` leaves it to the hook. */
  isOpen?: boolean
  defaultOpen: boolean
  /** At a point, a request to open is not honored: `isOpen` alone opens it. */
  isAtPoint: boolean
  /** Whether it has something to show: only then does Escape close it. */
  hasTitle: boolean
  onOpen?: (event: TooltipEvent) => void
  onClose?: (event: TooltipEvent) => void
  /** How long the pointer or the focus rests on the child before it opens, in milliseconds. */
  enterDelay: number
  /** How long after they leave before it closes. */
  leaveDelay: number
  /** How long a finger holds before it opens. */
  enterTouchDelay: number
  /** How long after the finger lifts (or a tap opened it) before it closes. */
  leaveTouchDelay: number
  shouldOpenOnHover: boolean
  shouldOpenOnFocus: boolean
  shouldOpenOnTouch: boolean
  /** The theme's window: with it, every tooltip under the theme is a group of its own kind. */
  skipDelayDuration?: number
}

/**
 * The state of a tooltip: whether it is open (its own, or its owner's), the timers that open and close
 * it, and the handlers of its child, of the wrapper of a child that takes no press, and of the tooltip
 * itself, each the platform's (`triggerEvents`). Opening and closing are delayed; the pointer moving
 * onto the tooltip keeps it open (WCAG 1.4.13); Escape closes it at once, and a phone's back button is
 * left to the screen.
 */
export function useTooltip({
  isOpen: isOpenProp,
  defaultOpen,
  isAtPoint,
  hasTitle,
  onOpen,
  onClose,
  enterDelay,
  leaveDelay,
  enterTouchDelay,
  leaveTouchDelay,
  shouldOpenOnHover,
  shouldOpenOnFocus,
  shouldOpenOnTouch,
  skipDelayDuration = 0,
}: Readonly<UseTooltipParams>) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const isOpen = isOpenProp ?? ownOpen
  // In a group, one that opens just after another closed (or while one is open) needs no delay, and
  // the one still showing closes. A tooltip the app controls is left out of it.
  const theme = useTheme()
  const nearestGroup = useContext(TooltipGroupContext)
  const group =
    nearestGroup ??
    (skipDelayDuration > 0 ? getThemeTooltipGroup<TooltipEvent>(theme, skipDelayDuration) : null)
  const latest = useRef({ isOpen, isOpenProp, isAtPoint, onOpen, onClose, group })
  useEffect(() => {
    latest.current = { isOpen, isOpenProp, isAtPoint, onOpen, onClose, group }
  })

  // The timers are `@gild-ui/shared`'s, made once: they read the tooltip as it is when they run.
  const delays = useRef<TooltipDelays<TooltipEvent> | null>(null)
  const getDelays = useCallback(() => {
    delays.current ??= createTooltipDelays(() => latest.current, setOwnOpen)
    return delays.current
  }, [])
  const ask = useCallback(
    (next: boolean, event: TooltipEvent, delay: number) => getDelays().ask(next, event, delay),
    [getDelays]
  )

  const isInGroup = group !== null && isOpenProp === undefined
  useEffect(() => {
    if (!isInGroup || !isOpen) return undefined
    const { closeNow } = getDelays()
    group.open(closeNow)
    return () => group.release(closeNow)
  }, [group, isInGroup, isOpen, getDelays])
  const getEnterDelay = () => (isInGroup && group.shouldSkipDelay() ? 0 : enterDelay)
  useEffect(() => () => delays.current?.clear(), [])

  // A tap opens it at once, and it closes `leaveTouchDelay` after it shows, as after a finger lifts.
  const tapped = useRef<TooltipEvent | null>(null)
  useEffect(() => {
    if (!isOpen || tapped.current === null) return
    ask(false, tapped.current, leaveTouchDelay)
    tapped.current = null
  }, [isOpen, ask, leaveTouchDelay])

  // What each intent asks for, made by two factories: every platform calls the same two handlers, so
  // each runs on both, whichever events lead to it.
  const opening =
    (isOn: boolean, delayOf: () => number) => (event: TooltipEvent, delay?: number) => {
      if (isOn) ask(true, event, delay ?? delayOf())
    }
  const closing = (isOn: boolean, delay: number) => (event: TooltipEvent) => {
    if (isOn) ask(false, event, delay)
  }
  // Escape closes it at once; a phone's back button is the screen's, not a tooltip's.
  useDismiss({ isOpen: isOpen && hasTitle, onEscape: closing(true, 0), back: false })
  const childHandlers = useTriggerEvents(
    {
      onHoverStart: opening(shouldOpenOnHover, getEnterDelay),
      onHoverEnd: closing(shouldOpenOnHover, leaveDelay),
      onKeyboardFocus: opening(shouldOpenOnFocus, getEnterDelay),
      onFocusLeave: closing(shouldOpenOnFocus, leaveDelay),
      // Held, it opens when the platform says (`delay` is what is left to wait).
      onHold: opening(shouldOpenOnTouch, getEnterDelay),
      onHoldEnd: closing(shouldOpenOnTouch, leaveTouchDelay),
      // A press of the child closes it, as a native `title` goes away.
      onMousePress: closing(true, 0),
    },
    { holdDelay: enterTouchDelay }
  )
  // A child that takes no press of its own (a phone's plain view, a disabled control) is wrapped: a
  // tap of the wrapper opens the tooltip.
  const tapHandlers = useTriggerEvents({
    onTap: (event) => {
      if (!shouldOpenOnTouch) return
      tapped.current = event
      ask(true, event, 0)
    },
  })
  const wrapperHandlers = { ...childHandlers, ...tapHandlers }

  // On the tooltip: a pointer that has moved onto it keeps it open, and closes it as it leaves.
  const surfaceHandlers = useTriggerEvents({
    onHoverStart: () => {
      if (shouldOpenOnHover) getDelays().clear()
    },
    onHoverEnd: closing(shouldOpenOnHover, leaveDelay),
  })

  return { isOpen, childHandlers, wrapperHandlers, surfaceHandlers }
}
