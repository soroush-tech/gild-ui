import { watchEffect, type Ref } from 'vue'

/**
 * Steps a focused field by the mouse wheel - up for a wheel up. A listener that is not passive, since
 * the page must not scroll as it turns. Call it in `setup`; `onStep` is read at each turn.
 */
export function useWheelStep(
  element: Ref<HTMLElement | null>,
  isEnabled: () => boolean,
  onStep: (direction: 1 | -1) => void
) {
  watchEffect((onCleanup) => {
    const target = element.value
    if (!isEnabled() || !target) return
    const handleWheel = (event: WheelEvent) => {
      if (target.ownerDocument.activeElement !== target) return
      event.preventDefault()
      onStep(event.deltaY < 0 ? 1 : -1)
    }
    target.addEventListener('wheel', handleWheel, { passive: false })
    onCleanup(() => target.removeEventListener('wheel', handleWheel))
  })
}
