import { computed, ref, toValue, type MaybeRefOrGetter } from 'vue'
import { clamp } from '@gild-ui/core/utils'
import { isRtl } from '@gild-ui/shared/dom/isRtl'
import {
  areValuesEqual,
  findClosest,
  getKeyValue,
  getValueAtPoint,
  isRangeKey,
  moveThumb,
  normalizeValues,
  type MovedThumb,
} from '@gild-ui/shared/styles/RangeInput'
import type { RangeInputMark, RangeInputOrientation } from '@gild-ui/shared/props/RangeInput'

/** The value a slider reports: a number for one thumb, an array for more. */
export type RangeInputValue = number | number[]

export interface UseRangeInputParams {
  /** The value - a number for one thumb, an array for more. `undefined` leaves it uncontrolled. */
  value?: number | readonly number[]
  defaultValue?: number | readonly number[]
  min: number
  max: number
  /** The step, or `null` for the marks alone. */
  step: number | null
  shiftStep: number
  marks: readonly RangeInputMark[]
  orientation: RangeInputOrientation
  shouldSwapThumbs: boolean
  isDisabled: boolean
  name?: string
  /** `event.target` is `{ value, name }`, so form libraries can read them. */
  onChange?: (event: Event, value: RangeInputValue, activeThumb: number) => void
  onChangeCommitted?: (event: Event, value: RangeInputValue) => void
}

// No thumb pressed, hovered or focused; no pointer down.
const NONE = -1

// An event of the same kind whose `target` is the slider's value and name: what a form library
// reads - without touching the original event's own target.
function withTarget(event: Event, target: { value: RangeInputValue; name?: string }) {
  const clone = new (event.constructor as typeof Event)(event.type, event)
  Object.defineProperty(clone, 'target', { writable: true, value: target })
  return clone
}

/**
 * A slider's state, the Vue form of the web's hook: its value (controlled or not) as the thumbs' sorted
 * values, which thumb is pressed, hovered or focused, and the handlers - the pointer's on the root,
 * which keeps the pointer while it drags, and the keys' and the native input's on each thumb's own
 * input. Call it in `setup` with the options (a getter, a ref or an object).
 */
export function useRangeInput(options: MaybeRefOrGetter<UseRangeInputParams>) {
  const params = computed(() => toValue(options))
  const own = ref<number | readonly number[]>(toValue(options).defaultValue ?? toValue(options).min)
  const value = computed(() => params.value.value ?? own.value)
  const isRange = computed(() => typeof value.value !== 'number')
  const values = computed(() => normalizeValues(value.value, params.value.min, params.value.max))
  const active = ref(NONE)
  const hovered = ref(NONE)
  const focused = ref(NONE)
  const lastUsed = ref(NONE)
  // The thumb a drag holds, and the pointer that holds it.
  let dragIndex = NONE
  let pointerId = NONE
  // What was last told, so a release with no move commits the value it began with.
  let lastChanged: RangeInputValue = 0

  const toOutput = (list: readonly number[]): RangeInputValue =>
    isRange.value ? [...list] : list[0]

  const emit = (event: Event, list: number[], index: number) => {
    const next = toOutput(list)
    const isSame = areValuesEqual(list, values.value)
    own.value = next
    if (isSame) return
    lastChanged = next
    params.value.onChange?.(
      withTarget(event, { value: next, name: params.value.name }),
      next,
      index
    )
  }

  const focusThumb = (root: Element, index: number) => {
    const input = root.querySelector<HTMLInputElement>(`input[data-index="${index}"]`)
    input?.focus({ preventScroll: true })
  }

  // Where a point puts the value, and which thumb takes it: the nearest on a press, the one held
  // on a drag.
  const resolveAt = (event: PointerEvent, root: HTMLElement, held: number): MovedThumb | null => {
    const { min, max, step, marks, orientation, shouldSwapThumbs } = params.value
    const target = getValueAtPoint({
      x: event.clientX,
      y: event.clientY,
      rect: root.getBoundingClientRect(),
      orientation,
      isRtl: isRtl(root),
      min,
      max,
      step,
      marks,
    })
    if (target === null) return null
    const index = held === NONE ? findClosest(values.value, target, lastUsed.value) : held
    return moveThumb(values.value, index, target, shouldSwapThumbs)
  }

  const hold = (event: PointerEvent, root: HTMLElement, moved: MovedThumb) => {
    dragIndex = moved.index
    active.value = moved.index
    lastUsed.value = moved.index
    focusThumb(root, moved.index)
    emit(event, moved.values, moved.index)
  }

  const handlePointerDown = (event: PointerEvent) => {
    if (params.value.isDisabled || event.defaultPrevented || event.button !== 0) return
    const root = event.currentTarget as HTMLElement
    const moved = resolveAt(event, root, NONE)
    if (moved === null) return
    // The press focuses the thumb itself, and selects no text.
    event.preventDefault()
    pointerId = event.pointerId
    lastChanged = toOutput(values.value)
    hold(event, root, moved)
    try {
      root.setPointerCapture(event.pointerId)
    } catch {
      // A pointer that is gone - a synthetic event's - can't be captured; the slider still follows it.
    }
  }

  const release = (event: PointerEvent) => {
    const root = event.currentTarget as HTMLElement
    active.value = NONE
    pointerId = NONE
    dragIndex = NONE
    if (root.hasPointerCapture?.(event.pointerId)) root.releasePointerCapture(event.pointerId)
    params.value.onChangeCommitted?.(event, lastChanged)
  }

  const handlePointerMove = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return
    // The button is up: a release that never came - taken by another element - ends the drag.
    if (event.buttons === 0) return release(event)
    const root = event.currentTarget as HTMLElement
    const moved = resolveAt(event, root, dragIndex)
    if (moved !== null) hold(event, root, moved)
  }

  const handlePointerEnd = (event: PointerEvent) => {
    if (event.pointerId === pointerId) release(event)
  }

  // A key or the native input moves one thumb: to a value it may have passed a neighbour with.
  const change = (event: Event, index: number, target: number) => {
    const { min, max, shouldSwapThumbs } = params.value
    const moved = moveThumb(values.value, index, clamp(target, min, max), shouldSwapThumbs)
    // The input is in its thumb, and the thumb in the slider.
    const input = event.currentTarget as HTMLElement
    if (moved.index !== index) focusThumb(input.parentElement!.parentElement!, moved.index)
    focused.value = moved.index
    emit(event, moved.values, moved.index)
    params.value.onChangeCommitted?.(event, toOutput(moved.values))
  }

  const getInputProps = (index: number) => ({
    onKeydown: (event: KeyboardEvent) => {
      if (!isRangeKey(event.key)) return
      event.preventDefault()
      const { step, shiftStep, min, max, marks } = params.value
      const next = getKeyValue({
        key: event.key,
        shiftKey: event.shiftKey,
        value: values.value[index],
        step,
        shiftStep,
        min,
        max,
        isRtl: isRtl(event.currentTarget as Element),
        marks,
      })
      if (next !== null) change(event, index, next)
    },
    // The native input reports a change too - assistive technology sets it directly.
    onInput: (event: Event) => {
      const typed = (event.currentTarget as HTMLInputElement).valueAsNumber
      const { step, marks } = params.value
      const markValues = marks.map((mark) => mark.value)
      const target =
        step === null && markValues.length > 0 ? markValues[findClosest(markValues, typed)] : typed
      change(event, index, target)
    },
    onFocus: () => {
      focused.value = index
    },
    onBlur: () => {
      focused.value = NONE
    },
  })

  const getThumbProps = (index: number) => ({
    onMouseenter: () => {
      hovered.value = index
    },
    onMouseleave: () => {
      hovered.value = NONE
    },
  })

  return {
    values,
    isRange,
    active: computed(() => (params.value.isDisabled ? NONE : active.value)),
    hovered,
    focused,
    lastUsed,
    rootProps: {
      onPointerdown: handlePointerDown,
      onPointermove: handlePointerMove,
      onPointerup: handlePointerEnd,
      onPointercancel: handlePointerEnd,
      onLostpointercapture: handlePointerEnd,
    },
    getInputProps,
    getThumbProps,
  }
}
