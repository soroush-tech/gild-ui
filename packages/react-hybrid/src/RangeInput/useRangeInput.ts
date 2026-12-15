'use client'

import { createRef, useRef, useState, type RefObject } from 'react'
import { clamp } from '@gild-ui/core/utils'
import type {
  RangeInputMark as Mark,
  RangeInputOrientation as Orientation,
} from '@gild-ui/shared/props/RangeInput'
import {
  areValuesEqual,
  findClosest,
  getKeyValue,
  getValueAtPoint,
  moveThumb,
  normalizeValues,
  type MovedThumb,
} from '@gild-ui/shared/styles/RangeInput'
import { focusSliderInput, useDrag, withTarget, type DragPoint } from '../base'

/** The value of a slider: a number for one thumb, an array for more. */
export type RangeInputValue = number | number[]

/** What a slider's state is made from: its resolved props. */
export interface UseRangeInputParams {
  /** The value: a number for one thumb, an array for more. `undefined` leaves it uncontrolled. */
  value?: number | readonly number[]
  defaultValue?: number | readonly number[]
  min: number
  max: number
  /** The step, or `null` for the marks alone. */
  step: number | null
  shiftStep: number
  marks: readonly Mark[]
  orientation: Orientation
  shouldSwapThumbs: boolean
  isDisabled: boolean
  name?: string
  /** `event.target` is `{ value, name }`, so form libraries can read them. */
  onChange?: (event: Event, value: RangeInputValue, activeThumb: number) => void
  onChangeCommitted?: (event: Event, value: RangeInputValue) => void
}

// No thumb pressed or used yet.
const NONE = -1

/**
 * A slider's state, on both platforms: its value (controlled or not) as the thumbs' sorted values, the
 * thumb pressed and the one used last, a press and a drag on the root (`useDrag`: the pointer of the
 * web, a phone's finger), and the keys of each thumb's input (the web's keys, a phone's screen reader's
 * steps), which move one thumb, passing its neighbour or not, and commit at once.
 */
export function useRangeInput({
  value: valueProp,
  defaultValue,
  min,
  max,
  step,
  shiftStep,
  marks,
  orientation,
  shouldSwapThumbs,
  isDisabled,
  name,
  onChange,
  onChangeCommitted,
}: UseRangeInputParams) {
  const [ownValue, setOwnValue] = useState<number | readonly number[]>(defaultValue ?? min)
  const value = valueProp ?? ownValue
  const isRange = typeof value !== 'number'
  const values = normalizeValues(value, min, max)
  const [active, setActive] = useState(NONE)
  const [lastUsed, setLastUsed] = useState(NONE)
  // The thumb a drag holds, and what was last told, so a release with no move commits what it began with.
  const dragIndex = useRef(NONE)
  const lastChanged = useRef<RangeInputValue>(0)
  // The input of each thumb, which a press or a swap gives the focus (the web's; a phone has none).
  const inputs = useRef<RefObject<HTMLInputElement | null>[]>([])
  const inputRef = (index: number) => (inputs.current[index] ??= createRef())
  const focusThumb = (index: number) => focusSliderInput(inputRef(index).current)

  const toOutput = (list: readonly number[]): RangeInputValue => (isRange ? [...list] : list[0])

  const emit = (event: object, list: number[], index: number) => {
    const next = toOutput(list)
    setOwnValue(next)
    if (areValuesEqual(list, values)) return
    lastChanged.current = next
    onChange?.(withTarget<Event>(event, { value: next, name }), next, index)
  }

  // Where a point puts the value, and which thumb takes it: the nearest on a press (a tie to the one
  // used last), the one held on a drag.
  const resolveAt = (point: DragPoint, held: number): MovedThumb | null => {
    const target = getValueAtPoint({
      x: point.x,
      y: point.y,
      rect: { left: 0, bottom: point.height, width: point.width, height: point.height },
      orientation,
      isRtl: point.isRtl,
      min,
      max,
      step,
      marks,
    })
    if (target === null) return null
    const index = held === NONE ? findClosest(values, target, lastUsed) : held
    return moveThumb(values, index, target, shouldSwapThumbs)
  }

  const hold = (event: object, moved: MovedThumb) => {
    dragIndex.current = moved.index
    setActive(moved.index)
    setLastUsed(moved.index)
    focusThumb(moved.index)
    emit(event, moved.values, moved.index)
  }

  const drag = useDrag({
    isDisabled,
    onStart: (point, event) => {
      const moved = resolveAt(point, NONE)
      if (moved === null) return false
      lastChanged.current = toOutput(values)
      hold(event, moved)
      return true
    },
    onMove: (point, event) => {
      const moved = resolveAt(point, dragIndex.current)
      if (moved !== null) hold(event, moved)
    },
    onEnd: (event) => {
      setActive(NONE)
      dragIndex.current = NONE
      onChangeCommitted?.(event as Event, lastChanged.current)
    },
  })

  /**
   * One thumb moved to `target` by a key, the screen reader or the web's input: with no step, to the
   * nearest mark; past a neighbour, the focus follows it. It commits at once.
   */
  const change = (index: number, target: number, event: object) => {
    const markValues = marks.map((mark) => mark.value)
    const snapped =
      step === null && markValues.length > 0 ? markValues[findClosest(markValues, target)] : target
    const moved = moveThumb(values, index, clamp(snapped, min, max), shouldSwapThumbs)
    if (moved.index !== index) focusThumb(moved.index)
    setLastUsed(moved.index)
    emit(event, moved.values, moved.index)
    onChangeCommitted?.(event as Event, toOutput(moved.values))
  }

  /** A key on a thumb's input: the value it moves the thumb to, if any. */
  const handleKey = (index: number, key: string, shiftKey: boolean, event: object) => {
    const next = getKeyValue({
      key,
      shiftKey,
      value: values[index],
      step,
      shiftStep,
      min,
      max,
      isRtl: drag.isRtl(),
      marks,
    })
    if (next !== null) change(index, next, event)
  }

  return {
    values,
    isRange,
    active: isDisabled ? NONE : active,
    lastUsed,
    rootProps: drag.rootProps,
    probe: drag.probe,
    inputRef,
    handleKey,
    change,
  }
}
