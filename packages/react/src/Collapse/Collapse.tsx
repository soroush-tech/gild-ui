'use client'

import { useRef } from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import type {
  CollapseOrientation,
  CollapseProps,
} from '@gild-ui/react-core/Collapse/Collapse.types'
import type { TransitionStatus } from '@gild-ui/shared/props/Transition'
import {
  collapseInnerStyles,
  collapsePartShouldForwardProp,
  collapseRootStyles,
  collapseShouldForwardProp,
  collapseWrapperStyles,
  isCollapsedToNothing,
} from '@gild-ui/shared/styles/Collapse'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useTransition } from '@gild-ui/react-core/utils/useTransition'

// Its props are declared in `Collapse.types.ts`; the tests and `Accordion` take them from here too.
export type { CollapseProps } from '@gild-ui/react-core/Collapse/Collapse.types'

interface RootStyle {
  status: TransitionStatus
  duration: number
  easing: string
  orientation: CollapseOrientation
  collapsedSize: string
}

interface PartStyle {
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
})<PartStyle>(collapseWrapperStyles)

const CollapseInner = styled('div', {
  name: 'Collapse',
  slot: 'inner',
  label: 'CollapseInner',
  shouldForwardProp: collapsePartShouldForwardProp,
})<{ orientation: CollapseOrientation }>(collapseInnerStyles)

/**
 * @description Opens and closes its content by its height - or, horizontal, its width: a grid track
 * that moves from nothing to the size of its content, so content that grows keeps showing and what
 * follows moves with it. Closed, it keeps `collapsedSize`, and its content is `inert` when that is
 * nothing. A user who asked for less motion sees it change at once.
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
  const collapsed = typeof collapsedSize === 'number' ? `${collapsedSize}px` : collapsedSize

  const rootRef = useRef<HTMLDivElement>(null)
  const { status, duration } = useTransition({
    isShown,
    shouldAppear,
    shouldMountOnEnter,
    shouldUnmountOnExit,
    timeout,
    nodeRef: rootRef,
    onEnter: (node) => {
      // The closed track is drawn before it opens, so the browser has a size to move from.
      node.getBoundingClientRect()
      onEnter?.(node)
    },
    onEntering,
    onEntered,
    onExit,
    onExiting,
    onExited,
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
      <CollapseWrapper
        orientation={orientation}
        collapsedSize={collapsed}
        {...slotProps?.wrapper}
        // After the app's props: closed at nothing, the content is out of the focus order and the
        // accessibility tree.
        inert={status === 'exited' && isCollapsedToNothing(collapsed)}
      >
        <CollapseInner orientation={orientation} {...slotProps?.inner}>
          {children}
        </CollapseInner>
      </CollapseWrapper>
    </CollapseRoot>
  )
}
