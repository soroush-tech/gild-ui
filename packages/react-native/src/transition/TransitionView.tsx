import {
  useRef,
  type ComponentRef,
  type ComponentType,
  type ReactNode,
  type RefObject,
} from 'react'
import type { View } from 'react-native'
import { toDataSet } from '@gild-ui/shared/hybrid/dataSet'
import type { TransitionStatus } from '@gild-ui/shared/props/Transition'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { useTransition, type TransitionProps } from '@gild-ui/react-core/utils/useTransition'
import { useReducedMotion } from './motion'

// What the transitions of a phone share. The web draws the transition on its one child, through
// the child's `style`; a phone's styles animate only on a component made with a motion style, so a
// phone's transition is a `View` of its own around the child, made with one, and the child is drawn
// as it is. The state, the timing and the callbacks are the web's `useTransition`.

/** What the `View` of a transition is given: where it is, how long and how smoothly it moves. */
export interface TransitionViewProps {
  ref: RefObject<ComponentRef<typeof View> | null>
  status: TransitionStatus
  duration: number
  easing: string
  'aria-hidden'?: boolean
  /** The `data-*` attributes given to the transition, which the web build of an app writes on the view. */
  dataSet?: Readonly<Record<string, unknown>>
  /** Drawn as one picture while it moves, so a fade takes the shadows inside it along. */
  needsOffscreenAlphaCompositing?: boolean
  children: ReactNode
}

/**
 * The part every transition of a phone shares: the status of the web's `useTransition` (with no
 * time for a user who asked for less motion), and `Root` - the transition's `View` - drawn for it
 * around the child, with `extra` props of the transition's own and the `data-*` attributes given, as its
 * `dataSet`. Null while unmounted. The node the callbacks are told of is the native view of `Root`.
 */
export function TransitionView<Extra extends object>({
  Root,
  extra,
  children,
  isShown = false,
  shouldAppear = true,
  shouldMountOnEnter = false,
  shouldUnmountOnExit = false,
  timeout,
  easing = 'standard',
  onEnter,
  onEntering,
  onEntered,
  onExit,
  onExiting,
  onExited,
  ...attributes
}: Readonly<TransitionProps & { Root: ComponentType<TransitionViewProps & Extra>; extra: Extra }>) {
  const theme = useTheme()
  const isReduced = useReducedMotion()
  const nodeRef = useRef<ComponentRef<typeof View>>(null)
  const { status, duration } = useTransition({
    onEnter,
    onEntering,
    onEntered,
    onExit,
    onExiting,
    onExited,
    isShown,
    shouldAppear,
    shouldMountOnEnter,
    shouldUnmountOnExit,
    timeout: isReduced ? 0 : (timeout ?? theme.transitions.duration.standard),
    // The callbacks are told of the native view: the props, the web's, name it an `HTMLElement`.
    nodeRef: nodeRef as unknown as RefObject<HTMLElement | null>,
  })
  if (status === 'unmounted') return null
  return (
    <Root
      {...extra}
      dataSet={toDataSet(attributes).dataSet}
      ref={nodeRef}
      status={status}
      duration={duration}
      easing={theme.transitions.easing[easing]}
      aria-hidden={status === 'exited' || undefined}
      // While it moves, the view and what it holds are drawn as one picture and faded as one: Android
      // fades a view's content with its opacity but not the shadow of a raised surface inside it (an
      // elevation), which stayed behind while a Snackbar or a Menu faded out.
      needsOffscreenAlphaCompositing={status === 'entering' || status === 'exiting'}
    >
      {children}
    </Root>
  )
}
