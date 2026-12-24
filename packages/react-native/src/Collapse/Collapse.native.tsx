import { transition } from '@umber-style/motion'
import { useRef, useState } from 'react'
import type { LayoutChangeEvent } from 'react-native'
import { createShouldForwardProp } from '@soroush.tech/styled-system/should-forward-prop'
import type { CollapseOrientation } from '@gild-ui/shared/props/Collapse'
import type { TransitionStatus } from '@gild-ui/shared/props/Transition'
import { collapsePartShouldForwardProp, collapseSizeOf } from '@gild-ui/shared/styles/Collapse'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useTransition } from '@gild-ui/react-core/utils/useTransition'
import type { CollapseProps } from '@gild-ui/react-core/Collapse/Collapse.types'
import { useReducedMotion } from '../transition/motion'

// The phone's Collapse, over the same props as the web's: a root that cuts off its content and
// whose size the motion driver moves, a wrapper that is laid out at the size of its content and
// reports it (`onLayout`), and the inner box. The size is a number at every moment - the collapsed
// size closed, the content's open - so the driver always has two numbers to move between, and a
// content that grows while open is followed. Closed with no collapsed size, it is hidden from touch
// and the screen reader.

interface RootStyle {
  status: TransitionStatus
  duration: number
  easing: string
  orientation: CollapseOrientation
  collapsedSize: string | number
  contentSize: number | undefined
}

const CollapseRoot = styled('div', {
  name: 'Collapse',
  label: 'Collapse',
  shouldForwardProp: createShouldForwardProp([
    'status',
    'duration',
    'easing',
    'orientation',
    'collapsedSize',
    'contentSize',
  ]),
})(
  // A transition key in an object style, so the engine wraps the root in the driver's animated view
  // from its first render: from a function style alone it would wrap it late, mount it again and warn.
  // No property and no time: the transition of the size below replaces it.
  transition({ duration: 0 }),
  ({ status, duration, easing, orientation, collapsedSize, contentSize }: RootStyle) => {
    const size = collapseSizeOf(orientation)
    const isClosed = status === 'exited' || status === 'exiting'
    return {
      overflow: 'hidden' as const,
      // Horizontal, the wrapper sits in a row: it keeps the width of its content, not the root's.
      flexDirection: orientation === 'horizontal' ? ('row' as const) : ('column' as const),
      ...transition({ property: size, duration, easing }),
      ...(isClosed && { [size]: collapsedSize }),
      ...(!isClosed && contentSize !== undefined && { [size]: contentSize }),
      ...(status === 'exited' &&
        Number.parseFloat(String(collapsedSize)) === 0 && { pointerEvents: 'none' as const }),
    }
  }
)

// Along the way it opens, a view keeps the size of its content (it does not shrink on a phone).
const CollapseWrapper = styled('div', {
  name: 'Collapse',
  slot: 'wrapper',
  label: 'CollapseWrapper',
  shouldForwardProp: collapsePartShouldForwardProp,
})<{ orientation: CollapseOrientation; onLayout: (event: LayoutChangeEvent) => void }>({})

const CollapseInner = styled('div', {
  name: 'Collapse',
  slot: 'inner',
  label: 'CollapseInner',
  shouldForwardProp: collapsePartShouldForwardProp,
})<{ orientation: CollapseOrientation }>({})

/**
 * @description Opens and closes its content by its height - or, horizontal, its width. The size it
 * moves to is the content's, as it is laid out, so content that grows keeps showing. Closed, it
 * keeps `collapsedSize` and is hidden when that is nothing. A user who asked for less motion sees it
 * change at once.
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
  const isReduced = useReducedMotion()
  const shouldAppear = shouldAppearProp ?? dp.shouldAppear ?? true
  const timeout = timeoutProp ?? dp.timeout ?? theme.transitions.duration.standard
  const easing = easingProp ?? dp.easing ?? 'standard'
  const collapsedSize = collapsedSizeProp ?? dp.collapsedSize ?? 0
  const orientation = orientationProp ?? dp.orientation ?? 'vertical'

  const [contentSize, setContentSize] = useState<number>()
  const measure = ({ nativeEvent: { layout } }: LayoutChangeEvent) =>
    setContentSize(orientation === 'horizontal' ? layout.width : layout.height)

  const rootRef = useRef<HTMLDivElement>(null)
  const { status, duration } = useTransition({
    isShown,
    shouldAppear,
    shouldMountOnEnter,
    shouldUnmountOnExit,
    timeout: isReduced ? 0 : timeout,
    nodeRef: rootRef,
    onEnter,
    onEntering,
    onEntered,
    onExit,
    onExiting,
    onExited,
  })
  if (status === 'unmounted') return null

  const isHidden = status === 'exited' && Number.parseFloat(String(collapsedSize)) === 0
  return (
    <CollapseRoot
      {...rest}
      ref={rootRef}
      status={status}
      duration={duration}
      easing={theme.transitions.easing[easing]}
      orientation={orientation}
      collapsedSize={collapsedSize}
      contentSize={contentSize}
      aria-hidden={isHidden || undefined}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      <CollapseWrapper
        orientation={orientation}
        onLayout={measure}
        {...mergeOverrides(slotProps?.wrapper)}
      >
        <CollapseInner orientation={orientation} {...mergeOverrides(slotProps?.inner)}>
          {children}
        </CollapseInner>
      </CollapseWrapper>
    </CollapseRoot>
  )
}
