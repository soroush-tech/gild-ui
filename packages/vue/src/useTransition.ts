import { computed, onBeforeUnmount, onMounted, ref, watch, type ComputedRef } from 'vue'
import type { TransitionStatus, TransitionTimeout } from '@gild-ui/shared/props/Transition'
import {
  getInitialTransitionStatus,
  getTransitionDuration,
  REDUCED_MOTION_QUERY,
} from '@gild-ui/shared/styles/Transition'

/** The moments of a transition, each emitted with the node it moves: `onEnter` of the web is `@enter`. */
export type TransitionEvent = 'enter' | 'entering' | 'entered' | 'exit' | 'exiting' | 'exited'

/** What a transition emits: the callbacks of the web (`onEnter`, ...) as Vue events, each with the node it moves. */
export type TransitionEmits = { [E in TransitionEvent]: (node: HTMLElement) => true }

/** The runtime declaration of the events of a transition. */
export const transitionEmits: { [E in TransitionEvent]: () => true } = {
  enter: () => true,
  entering: () => true,
  entered: () => true,
  exit: () => true,
  exiting: () => true,
  exited: () => true,
}

/** What the state of a transition is read from, resolved: the props with their defaults. */
export interface UseTransitionParams {
  isShown: boolean
  shouldAppear: boolean
  shouldMountOnEnter: boolean
  shouldUnmountOnExit: boolean
  timeout: TransitionTimeout
}

// A user who asked for less motion gets none: the transition ends at once.
const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' && window.matchMedia(REDUCED_MOTION_QUERY).matches

/**
 * The state of a show-and-hide transition, as `useTransition` of `@gild-ui/react` keeps it. `isShown`
 * asks for it in or out and the status follows: out (`exited`) to `entering` to `entered`, and back
 * through `exiting`. The component draws each status; this only keeps time, mounts and unmounts, and
 * tells `on` of each moment with the node `node` returns. A node that is not yet shown renders in its
 * out state first, so the browser has a start to move from. Call it in `setup`.
 */
export function useTransition(
  params: () => UseTransitionParams,
  node: () => HTMLElement | null,
  on: (event: TransitionEvent, node: HTMLElement) => void
): { status: ComputedRef<TransitionStatus>; duration: ComputedRef<number> } {
  const state = ref(getInitialTransitionStatus(params()))
  // A node asked in is in the tree, out, before it moves: derived, so nothing has to mount it.
  const status = computed(() =>
    params().isShown && state.value === 'unmounted' ? 'exited' : state.value
  )

  // What the server renders, and the first client render with it, is motion; the query follows.
  const isReduced = ref(false)
  let query: MediaQueryList | undefined
  const follow = () => {
    isReduced.value = query!.matches
  }
  onMounted(() => {
    if (typeof window.matchMedia !== 'function') return
    query = window.matchMedia(REDUCED_MOTION_QUERY)
    follow()
    query.addEventListener('change', follow)
  })

  let timer: ReturnType<typeof setTimeout> | undefined
  onBeforeUnmount(() => {
    query?.removeEventListener('change', follow)
    clearTimeout(timer)
  })

  // A move starts a tick after the render that asks for it, so the browser has drawn the state it
  // moves from. Everything it sets, it sets from a timer, not from the watcher itself.
  const isMovingIn = computed(
    () => params().isShown && (status.value === 'exited' || status.value === 'exiting')
  )
  const isMovingOut = computed(
    () => !params().isShown && (status.value === 'entering' || status.value === 'entered')
  )
  watch(
    [isMovingIn, isMovingOut],
    ([movingIn, movingOut], _previous, onCleanup) => {
      if (!movingIn && !movingOut) return
      const begin = setTimeout(() => {
        const { timeout, shouldUnmountOnExit } = params()
        const element = node()
        const tell = (event: TransitionEvent) => {
          if (element) on(event, element)
        }
        clearTimeout(timer)
        const ms = prefersReducedMotion() ? 0 : getTransitionDuration(timeout, movingIn)
        tell(movingIn ? 'enter' : 'exit')
        state.value = movingIn ? 'entering' : 'exiting'
        tell(movingIn ? 'entering' : 'exiting')
        timer = setTimeout(() => {
          if (movingIn) state.value = 'entered'
          else state.value = shouldUnmountOnExit ? 'unmounted' : 'exited'
          tell(movingIn ? 'entered' : 'exited')
        }, ms)
      }, 0)
      onCleanup(() => clearTimeout(begin))
    },
    { immediate: true }
  )

  // The time of the move the status is in, or - while it rests - of the next: styles that start
  // the move from the outside (a measured height) already have the right time to move by.
  const duration = computed(() =>
    isReduced.value ? 0 : getTransitionDuration(params().timeout, params().isShown)
  )
  return { status, duration }
}
