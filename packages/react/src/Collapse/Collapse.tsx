'use client'

import { useRef } from 'react'
import { styled } from '../style/styled'
import { mergeOverrides } from '#overrides'
import type { CollapseOrientation, CollapseProps } from './Collapse.types'
import type { TransitionStatus } from '@gild-ui/shared/props/Transition'
import {
  collapseInnerStyles,
  collapsePartShouldForwardProp,
  collapseRootStyles,
  collapseShouldForwardProp,
  collapseSizeOf,
  collapseWrapperStyles,
} from '@gild-ui/shared/styles/Collapse'
import { useDefaultProps } from '../theme/hooks/useDefaultProps'
import { useTheme } from '../styleEngine'
import { useTransition } from '../utils/useTransition'

// Its props are declared in `Collapse.types.ts`; the tests and `Accordion` take them from here too.
export type { CollapseProps } from './Collapse.types'

interface RootStyle {
  status: TransitionStatus
  duration: number
  easing: string
  orientation: CollapseOrientation
  collapsedSize: string
}

const CollapseRoot = styled('div', {
  name: 'Collapse',
  label: 'Collapse',
  shouldForwardProp: collapseShouldForwardProp,
})<RootStyle>(collapseRootStyles)

const CollapseWrapper = styled('div', {
  name: 'Collapse',
  slot: 'wrapper',
  label: 'CollapseWrapper',
  shouldForwardProp: collapsePartShouldForwardProp,
})<{ orientation: CollapseOrientation }>(collapseWrapperStyles)

const CollapseInner = styled('div', {
  name: 'Collapse',
  slot: 'inner',
  label: 'CollapseInner',
  shouldForwardProp: collapsePartShouldForwardProp,
})<{ orientation: CollapseOrientation }>(collapseInnerStyles)

/**
 * @description Opens and closes its content by its height - or, horizontal, its width. The size
 * it moves to is measured from the content, and left to the content once it is open, so content
 * that grows keeps showing. Closed, it keeps `collapsedSize` and is hidden when that is nothing.
 * A user who asked for less motion sees it change at once.
 */
export function Collapse({
  children,
  isShown = false,
  shouldAppear: shouldAppearProp,
  shouldMountOnEnter = false,
  shouldUnmountOnExit = false,
  timeout: timeoutProp,
  easing: easingProp,
  collapsedSize: collapsedSizeProp,
  orientation: orientationProp,
  onEnter,
  onEntering,
  onEntered,
  onExit,
  onExiting,
  onExited,
  className,
  style,
  slotProps,
  ...rest
}: Readonly<CollapseProps>) {
  const theme = useTheme()
  const dp = useDefaultProps('Collapse')
  const shouldAppear = shouldAppearProp ?? dp.shouldAppear ?? true
  const timeout = timeoutProp ?? dp.timeout ?? theme.transitions.duration.standard
  const easing = easingProp ?? dp.easing ?? 'standard'
  const collapsedSize = collapsedSizeProp ?? dp.collapsedSize ?? 0
  const orientation = orientationProp ?? dp.orientation ?? 'vertical'
  const size = collapseSizeOf(orientation)
  const collapsed = typeof collapsedSize === 'number' ? `${collapsedSize}px` : collapsedSize

  const rootRef = useRef<HTMLDivElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  // The content's size now - what the root moves to or from.
  const measure = () => {
    const wrapper = wrapperRef.current!
    return `${orientation === 'horizontal' ? wrapper.clientWidth : wrapper.clientHeight}px`
  }

  const { status, duration } = useTransition({
    isShown,
    shouldAppear,
    shouldMountOnEnter,
    shouldUnmountOnExit,
    timeout,
    nodeRef: rootRef,
    onEnter: (node) => {
      // The closed size is drawn before it opens, so the browser has a size to move from.
      node.getBoundingClientRect()
      onEnter?.(node)
    },
    onEntering: (node) => {
      node.style[size] = measure()
      onEntering?.(node)
    },
    onEntered: (node) => {
      node.style[size] = ''
      onEntered?.(node)
    },
    onExit: (node) => {
      node.style[size] = measure()
      node.getBoundingClientRect()
      onExit?.(node)
    },
    onExiting: (node) => {
      node.style[size] = collapsed
      onExiting?.(node)
    },
    onExited: (node) => {
      node.style[size] = ''
      onExited?.(node)
    },
  })
  if (status === 'unmounted') return null

  return (
    <CollapseRoot
      {...rest}
      ref={rootRef}
      status={status}
      duration={duration}
      easing={theme.transitions.easing[easing]}
      orientation={orientation}
      collapsedSize={collapsed}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      <CollapseWrapper ref={wrapperRef} orientation={orientation} {...slotProps?.wrapper}>
        <CollapseInner orientation={orientation} {...slotProps?.inner}>
          {children}
        </CollapseInner>
      </CollapseWrapper>
    </CollapseRoot>
  )
}
