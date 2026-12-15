import { onBeforeUnmount, toValue, watch, type MaybeRefOrGetter } from 'vue'

/** What `useAutoHide` is given. */
export interface UseAutoHideParams {
  isOpen: boolean
  /** How long it stays, in milliseconds - nothing keeps it open. */
  duration?: number
  /** How long it stays once the pointer or focus has left. Default: half of `duration`. */
  resumeDuration?: number
  /** Called when the time is up. */
  onHide: () => void
}

/**
 * The clock of a message that hides itself: it runs while the message is open, stops while the
 * pointer or the focus is on it, and starts again - for `resumeDuration` - once they leave. Call it in
 * `setup`, with the params (a getter, a ref or an object); it reads the latest `onHide` when the time
 * is up.
 */
export function useAutoHide(params: MaybeRefOrGetter<UseAutoHideParams>) {
  let timer: ReturnType<typeof setTimeout> | undefined
  const stop = () => clearTimeout(timer)
  const start = (ms: number | undefined) => {
    stop()
    if (ms !== undefined) timer = setTimeout(() => toValue(params).onHide(), ms)
  }
  watch(
    () => [toValue(params).isOpen, toValue(params).duration] as const,
    ([isOpen, duration]) => (isOpen ? start(duration) : stop()),
    { immediate: true }
  )
  onBeforeUnmount(stop)

  const resume = () => {
    const { isOpen, duration, resumeDuration } = toValue(params)
    if (!isOpen || duration === undefined) return
    start(resumeDuration ?? duration / 2)
  }
  return { pause: stop, resume }
}
