import { onBeforeUnmount, onMounted, onUpdated, ref, watch, type Ref } from 'vue'
import type { TabValue } from '@gild-ui/shared/props/Tabs'
import { isSameTabs, measureTabsOverflow } from '@gild-ui/shared/dom/tabs'

/**
 * The tabs of a row that don't fit whole in its list, for the row's menu - none unless `isEnabled`;
 * the Vue form of the web's hook. Each drawn tab is measured along the row and its size kept, so a
 * tab put in the menu comes back when the room grows. Measured after every render and on every
 * resize of the list; a measurement that changes nothing changes nothing, so the menu's button
 * appearing can't make the row go back and forth. `update` measures again on demand.
 */
export function useTabsOverflow(
  list: Readonly<Ref<HTMLElement | null>>,
  isEnabled: () => boolean,
  isVertical: () => boolean,
  values: () => readonly TabValue[],
  selected: () => TabValue | null
) {
  const sizes = new Map<TabValue, number>()
  const hidden = ref<TabValue[]>([])

  const update = () => {
    const element = list.value
    const out =
      isEnabled() && element
        ? measureTabsOverflow(element, values(), selected(), sizes, isVertical())
        : []
    if (!isSameTabs(hidden.value, out)) hidden.value = out
  }
  onMounted(update)
  onUpdated(update)

  let observer: ResizeObserver | undefined
  const observe = () => {
    observer?.disconnect()
    observer = undefined
    const element = list.value
    if (!isEnabled() || !element || typeof ResizeObserver === 'undefined') return
    observer = new ResizeObserver(update)
    observer.observe(element)
  }
  onMounted(observe)
  watch(isEnabled, observe, { flush: 'post' })
  onBeforeUnmount(() => observer?.disconnect())

  return { hidden, update }
}
