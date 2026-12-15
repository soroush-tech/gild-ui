'use client'

import { useCallback, useEffect, useRef } from 'react'

export interface UseAutoHideParams {
  isOpen: boolean
  /** How long it stays, in milliseconds: nothing keeps it open. */
  duration?: number
  /** How long it stays once the pointer, the focus or the finger has left. Default: half of `duration`. */
  resumeDuration?: number
  /** Called when the time is up. */
  onHide: () => void
}

/**
 * The clock of a message that hides itself: it runs while the message is open, stops while the user is
 * at it (the pointer or the focus on the web, a finger on a phone), and starts again, for
 * `resumeDuration`, once they leave.
 */
export function useAutoHide({ isOpen, duration, resumeDuration, onHide }: UseAutoHideParams) {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const hide = useRef(onHide)
  useEffect(() => {
    hide.current = onHide
  })

  const stop = useCallback(() => clearTimeout(timer.current), [])
  const start = useCallback(
    (ms: number | undefined) => {
      stop()
      if (ms !== undefined) timer.current = setTimeout(() => hide.current(), ms)
    },
    [stop]
  )

  useEffect(() => {
    if (!isOpen) return undefined
    start(duration)
    return stop
  }, [isOpen, duration, start, stop])

  const resume = useCallback(() => {
    if (!isOpen || duration === undefined) return
    start(resumeDuration ?? duration / 2)
  }, [isOpen, duration, resumeDuration, start])

  return { pause: stop, resume }
}
