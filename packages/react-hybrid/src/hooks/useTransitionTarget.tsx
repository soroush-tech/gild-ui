'use client'

import { useRef, type ReactElement } from 'react'
import type { TransitionStyleContext } from '@gild-ui/shared/styles/Transition'
import { MotionTarget } from '../base'
import { useTheme, type SharedStyleObject } from '../engine/styleEngine'
import { useTransition, type TransitionProps } from './useTransition'

/**
 * What every transition around one child shares, on both platforms: the defaults of the theme, the
 * status of `useTransition`, and the child moved by `getMotion` of where it is (the child itself on the
 * web, a view around it on a phone). The callbacks are told of the node that moves. Null while unmounted.
 */
export function useTransitionTarget(
  {
    children,
    isShown = false,
    shouldAppear = true,
    shouldMountOnEnter = false,
    shouldUnmountOnExit = false,
    timeout,
    easing = 'standard',
    ...callbacks
  }: Readonly<TransitionProps>,
  getMotion: (context: TransitionStyleContext) => SharedStyleObject
): ReactElement | null {
  const theme = useTheme()
  const nodeRef = useRef<unknown>(null)
  const { status, duration } = useTransition({
    ...callbacks,
    isShown,
    shouldAppear,
    shouldMountOnEnter,
    shouldUnmountOnExit,
    timeout: timeout ?? theme.transitions.duration.standard,
    nodeRef,
  })
  if (status === 'unmounted') return null
  const motion = getMotion({ status, duration, easing: theme.transitions.easing[easing] })
  return (
    <MotionTarget
      nodeRef={nodeRef}
      motion={motion}
      isHidden={status === 'exited'}
      isMoving={status === 'entering' || status === 'exiting'}
    >
      {children}
    </MotionTarget>
  )
}
