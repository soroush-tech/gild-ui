import { onBeforeUnmount, onMounted, onUpdated, ref, watch, type Ref } from 'vue'
import {
  TABS_AT_REST,
  isSameScroll,
  readScroll,
  scrollTabsByView,
  type TabsScrollState,
} from '@gild-ui/shared/dom/tabs'

/**
 * Keeps track of a scrolling tab list - whether its tabs overflow, and on which side some are out
 * of view - as it scrolls, resizes and renders again; the Vue form of the web's hook.
 */
export function useTabsScroll(
  list: Readonly<Ref<HTMLElement | null>>,
  isEnabled: () => boolean,
  isVertical: () => boolean
) {
  const state = ref<TabsScrollState>(TABS_AT_REST)

  const update = () => {
    if (!isEnabled()) return
    const next = readScroll(list.value as HTMLElement, isVertical())
    if (!isSameScroll(state.value, next)) state.value = next
  }

  // After every render: a tab added, removed or relabelled changes the answer.
  onMounted(update)
  onUpdated(update)

  let stop: (() => void) | undefined
  const listen = () => {
    stop?.()
    stop = undefined
    if (!isEnabled()) return
    const element = list.value as HTMLElement
    element.addEventListener('scroll', update)
    window.addEventListener('resize', update)
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    observer?.observe(element)
    stop = () => {
      element.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      observer?.disconnect()
    }
  }
  onMounted(listen)
  watch(isEnabled, listen, { flush: 'post' })
  onBeforeUnmount(() => stop?.())

  const scrollByView = (direction: -1 | 1) =>
    scrollTabsByView(list.value as HTMLElement, direction, isVertical())

  return { state, update, scrollByView }
}
