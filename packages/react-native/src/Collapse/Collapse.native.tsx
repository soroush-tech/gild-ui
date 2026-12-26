import { useLayoutTransition } from '@umber-style/motion/react-native/layout'
import { useRef, useState } from 'react'
import { Platform, type LayoutChangeEvent } from 'react-native'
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
// whose size changes at once, a wrapper that is laid out at the size of its content and reports it
// (`onLayout`), and the inner box. The size is a number - the collapsed size closed, the content's
// open - so a content that grows while open is followed. The platform animates the change of the
// root's frame, with the layout transition of the motion driver (`useLayoutTransition`): no size is
// moved frame by frame. Closed with no collapsed size, it is hidden from touch and the screen reader.
//
// On a phone the root cuts off with `overflow: 'scroll'`, not `'hidden'`. Both clip on iOS and
// Android, but the layout engine (Yoga) lays a child of a root that does not scroll out at most as
// big as the root along both axes: in a root 0 tall the wrapper is 0 tall too, reports 0, and the
// root never opens. Under a root that scrolls a child keeps its content's size, as a browser keeps
// it under `hidden`. On the web (react-native-web) `scroll` would draw scroll bars: `hidden` there.

interface RootStyle {
  status: TransitionStatus
  orientation: CollapseOrientation
  collapsedSize: string | number
  contentSize: number | undefined
}

const CollapseRoot = styled('div', {
  name: 'Collapse',
  label: 'Collapse',
  shouldForwardProp: createShouldForwardProp([
    'status',
    'orientation',
    'collapsedSize',
    'contentSize',
  ]),
})(({ status, orientation, collapsedSize, contentSize }: RootStyle) => {
  const size = collapseSizeOf(orientation)
  const isClosed = status === 'exited' || status === 'exiting'
  return {
    overflow: Platform.OS === 'web' ? ('hidden' as const) : ('scroll' as const),
    // Horizontal, the wrapper sits in a row: it keeps the width of its content, not the root's.
    flexDirection: orientation === 'horizontal' ? ('row' as const) : ('column' as const),
    ...(isClosed && { [size]: collapsedSize }),
    ...(!isClosed && contentSize !== undefined && { [size]: contentSize }),
    ...(status === 'exited' &&
      Number.parseFloat(String(collapsedSize)) === 0 && { pointerEvents: 'none' as const }),
  }
})

// Along the way it opens, it keeps the size of its content: the root over it scrolls (see above).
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
 * changes to is the content's, as it is laid out, so content that grows keeps showing; the platform
 * animates the change with the layout transition of the motion driver, when the app gave one to
 * `configure`. Closed, it keeps `collapsedSize` and is hidden when that is nothing. A user who asked
 * for less motion sees it change at once.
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
  // The platform animates the change of the root's frame. Optional: an app with no motion driver sees
  // the size change at once, and is not warned.
  const layoutTransition = useLayoutTransition({
    duration,
    easing: theme.transitions.easing[easing],
    isOptional: true,
  })
  if (status === 'unmounted') return null

  const isHidden = status === 'exited' && Number.parseFloat(String(collapsedSize)) === 0
  return (
    <CollapseRoot
      {...rest}
      {...layoutTransition}
      ref={rootRef}
      status={status}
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
