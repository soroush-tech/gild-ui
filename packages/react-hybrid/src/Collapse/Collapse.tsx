'use client'

import { useRef, useState } from 'react'
import type { CollapseOrientation } from '@gild-ui/shared/props/Collapse'
import {
  collapsePartShouldForwardProp,
  collapseShouldForwardProp,
  isCollapsedToNothing,
} from '@gild-ui/shared/styles/Collapse'
import { BaseView, select, useLiveNumber, type LayoutEvent } from '../base'
import { useLayoutTransition, useTheme } from '../engine/styleEngine'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { useTransition } from '../hooks/useTransition'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import {
  collapseInnerStyles,
  collapseRootStyles,
  collapseWrapperStyles,
  type CollapseRootStyleProps,
  type CollapseWrapperStyleProps,
} from './Collapse.styles'
import type { CollapseProps } from '@gild-ui/react-core/Collapse/Collapse.types'

const CollapseRoot = styled(BaseView, {
  name: 'Collapse',
  label: 'Collapse',
  shouldForwardProp: (prop, isAttribute) =>
    prop !== 'contentSize' && collapseShouldForwardProp(prop, isAttribute),
})<CollapseRootStyleProps>(...collapseRootStyles)

interface PartProps {
  orientation: CollapseOrientation
}

const CollapseWrapper = styled(BaseView, {
  name: 'Collapse',
  slot: 'wrapper',
  label: 'CollapseWrapper',
  shouldForwardProp: collapsePartShouldForwardProp,
})<CollapseWrapperStyleProps>(collapseWrapperStyles)

const CollapseInner = styled(BaseView, {
  name: 'Collapse',
  slot: 'inner',
  label: 'CollapseInner',
  shouldForwardProp: collapsePartShouldForwardProp,
})<PartProps>(collapseInnerStyles)

/**
 * Opens and closes its content by its height (or, horizontal, its width). The size it moves to is the
 * content's - a grid track on the web, the size it is laid out at on a phone - so content that grows
 * while open keeps showing. Closed, it keeps `collapsedSize`, and is hidden when that is nothing: its
 * content `inert` on the web. A user who asked for less motion sees it change at once. Its props are
 * `@gild-ui/react`'s.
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

  // The size of the content along the way it opens, as the wrapper was last laid out.
  const [contentSize, setContentSize] = useState<number>()
  const measure = ({ nativeEvent: { layout } }: LayoutEvent) =>
    setContentSize(orientation === 'horizontal' ? layout.width : layout.height)
  // One CSS variable on the web: the root's class stays the same as the content grows or shrinks.
  const liveSize = useLiveNumber(contentSize ?? 0)

  const rootRef = useRef<unknown>(null)
  const { status, duration } = useTransition({
    isShown,
    shouldAppear,
    shouldMountOnEnter,
    shouldUnmountOnExit,
    timeout,
    nodeRef: rootRef,
    onEnter,
    onEntering,
    onEntered,
    onExit,
    onExiting,
    onExited,
  })
  // A phone animates the change of the root's frame (none on the web, whose grid track moves). Optional:
  // an app with no motion driver sees the size change at once, and is not warned.
  const layoutTransition = useLayoutTransition({
    duration,
    easing: theme.transitions.easing[easing],
    isOptional: true,
  })
  if (status === 'unmounted') return null

  const isHidden = status === 'exited' && isCollapsedToNothing(collapsedSize)
  return (
    <CollapseRoot
      {...rest}
      {...layoutTransition}
      ref={rootRef}
      status={status}
      duration={duration}
      easing={theme.transitions.easing[easing]}
      orientation={orientation}
      collapsedSize={collapsedSize}
      contentSize={contentSize === undefined ? undefined : liveSize}
      aria-hidden={isHidden || undefined}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      <CollapseWrapper
        orientation={orientation}
        collapsedSize={collapsedSize}
        onLayout={measure}
        {...mergeOverrides(slotProps?.wrapper)}
        // After the app's props: closed at nothing, the web's content is out of the focus order and the
        // accessibility tree; a phone's root is hidden from both.
        inert={select({ web: isHidden || undefined, native: undefined })}
      >
        <CollapseInner orientation={orientation} {...mergeOverrides(slotProps?.inner)}>
          {children}
        </CollapseInner>
      </CollapseWrapper>
    </CollapseRoot>
  )
}
