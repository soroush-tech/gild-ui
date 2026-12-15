import { onBeforeUnmount } from 'vue'

export interface UseHoldRepeatOptions {
  /** How long a press is held before it starts to repeat, in milliseconds. Default: `400`. */
  delay?: number
  /** The time between repeats once it has started, in milliseconds. Default: `60`. */
  interval?: number
}

/**
 * Runs `action` at once on a press, then again and again while it is held - after a pause, so a
 * tap is one step. `start` begins it, `stop` ends it, and it ends by itself when the component
 * goes. Call it in `setup`; `action` is read at each run, so it may read the latest props.
 */
export function useHoldRepeat(
  action: () => void,
  { delay = 400, interval = 60 }: UseHoldRepeatOptions = {}
) {
  let timers: { pause?: number; repeat?: number } = {}
  const stop = () => {
    window.clearTimeout(timers.pause)
    window.clearInterval(timers.repeat)
    timers = {}
  }
  const start = () => {
    stop()
    action()
    timers.pause = window.setTimeout(() => {
      timers.repeat = window.setInterval(action, interval)
    }, delay)
  }
  onBeforeUnmount(stop)
  return { start, stop }
}
