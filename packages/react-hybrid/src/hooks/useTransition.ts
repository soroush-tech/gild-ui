'use client'

import { useEffect, useRef, useState, type ReactElement, type RefObject } from 'react'
import type {
  TransitionCallbacks,
  TransitionOwnProps,
  TransitionTimeout,
} from '@gild-ui/shared/props/Transition'
import {
  getInitialTransitionStatus,
  getTransitionDuration as getDuration,
  REDUCED_MOTION_QUERY,
} from '@gild-ui/shared/styles/Transition'
import { useMediaQuery } from '../engine/styleEngine'

/** What `useTransition` is given: when it moves, how long it takes, and who is told. */
export interface UseTransitionParams extends TransitionCallbacks<never> {
  isShown: boolean
  shouldAppear: boolean
  shouldMountOnEnter: boolean
  shouldUnmountOnExit: boolean
  timeout: TransitionTimeout
  /** The node that moves, handed to the callbacks: an element of the page on the web, a native view on a phone. */
  nodeRef: RefObject<unknown>
}

/**
 * The state of a show-and-hide transition, on both platforms. `isShown` asks for it in or out and the
 * status follows: out (`exited`) to `entering` to `entered`, and back through `exiting`. The component
 * draws each status; the hook only keeps time, mounts and unmounts, and tells the callbacks. A node that
 * is not yet shown renders in its out state first, so there is a start to move from. A user who asked for
 * less motion (the media query on the web, the system's setting on a phone) gets none: it ends at once.
 */
export function useTransition(params: UseTransitionParams) {
  const { isShown, shouldUnmountOnExit, nodeRef } = params
  const [state, setState] = useState(() => getInitialTransitionStatus(params))
  // A node asked in is in the tree, out, before it moves: derived, so no effect has to mount it.
  const status = isShown && state === 'unmounted' ? 'exited' : state
  const isReduced = useMediaQuery(REDUCED_MOTION_QUERY)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // The latest callbacks, timeouts and preference, so a re-render does not restart a transition.
  const latest = useRef({ ...params, isReduced })
  useEffect(() => {
    latest.current = { ...params, isReduced }
  })

  // A move starts a tick after the render that asks for it, so the state it moves from has been drawn.
  // Everything it sets, it sets from a timer, not from the effect itself.
  const isMovingIn = isShown && (status === 'exited' || status === 'exiting')
  const isMovingOut = !isShown && (status === 'entering' || status === 'entered')
  useEffect(() => {
    if (!isMovingIn && !isMovingOut) return undefined
    const begin = setTimeout(() => {
      const { timeout, onEnter, onEntering, onExit, onExiting } = latest.current
      const node = nodeRef.current as never
      const ms = latest.current.isReduced ? 0 : getDuration(timeout, isMovingIn)
      clearTimeout(timer.current)
      if (isMovingIn) {
        if (node) onEnter?.(node)
        setState('entering')
        if (node) onEntering?.(node)
        timer.current = setTimeout(() => {
          setState('entered')
          // Read as the time is up, so a callback that changed meanwhile is the one that is called.
          if (node) latest.current.onEntered?.(node)
        }, ms)
      } else {
        if (node) onExit?.(node)
        setState('exiting')
        if (node) onExiting?.(node)
        timer.current = setTimeout(() => {
          setState(shouldUnmountOnExit ? 'unmounted' : 'exited')
          if (node) latest.current.onExited?.(node)
        }, ms)
      }
    }, 0)
    return () => clearTimeout(begin)
  }, [isMovingIn, isMovingOut, shouldUnmountOnExit, nodeRef])

  useEffect(() => () => clearTimeout(timer.current), [])

  // The time of the move the status is in, or, while it rests, of the next: a style that starts the move
  // from outside already has the right time to move by.
  const duration = isReduced ? 0 : getDuration(params.timeout, isShown)
  return { status, duration }
}

/** The props every transition around one child takes: the child, and when and how it moves. */
export interface TransitionProps extends TransitionCallbacks, TransitionOwnProps {
  /** The one element that moves: it holds a `ref` and takes a `style`. */
  children: ReactElement
}
