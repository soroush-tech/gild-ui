import { computed, ref, toValue, type MaybeRefOrGetter } from 'vue'
import {
  formatNumber,
  getNumberKeyAction,
  getNumberStepState,
  getNumberSyntax,
  parseNumber,
  settleNumber,
  stepNumber,
} from '@gild-ui/shared/styles/NumberInput'

export interface UseNumberInputParams {
  /** The number - `null` for none, `undefined` leaves it uncontrolled. */
  value?: number | null
  defaultValue?: number | null
  onChange?: (value: number | null) => void
  onChangeCommitted?: (value: number | null) => void
  min?: number
  max?: number
  step: number
  smallStep: number
  largeStep: number
  format?: Intl.NumberFormatOptions
  locale?: string
  shouldSnapOnStep: boolean
  /** A field that takes no change: read-only, or disabled. */
  isFrozen: boolean
}

/** The text of the field an `input` event came from. */
const textOf = (event: Event) => (event.target as HTMLInputElement).value

/**
 * A number field's state, the Vue form of the web's hook: the number (controlled or not), the text the
 * user is typing - which is theirs until it is committed on blur or Enter - and the steps by key and by
 * button. A number typed is told at once; one outside the range is clamped when it is committed. Call it
 * in `setup` with the options (a getter, a ref or an object).
 */
export function useNumberInput(options: MaybeRefOrGetter<UseNumberInputParams>) {
  const own = ref<number | null>(toValue(options).defaultValue ?? null)
  const draft = ref<string | null>(null)
  const params = computed(() => toValue(options))
  const value = computed(() => {
    const controlled = params.value.value
    return controlled === undefined ? own.value : controlled
  })
  const syntax = computed(() => getNumberSyntax(params.value.locale, params.value.format))
  const text = computed(() => {
    if (draft.value !== null) return draft.value
    const { locale, format } = params.value
    return value.value === null ? '' : formatNumber(value.value, locale, format)
  })

  const update = (next: number | null) => {
    if (next === value.value) return
    own.value = next
    params.value.onChange?.(next)
  }

  const handleInput = (event: Event) => {
    const typed = textOf(event)
    draft.value = typed
    if (typed.trim() === '') return update(null)
    const parsed = parseNumber(typed, syntax.value)
    // Text that isn't a number yet - a lone minus - is left to be finished.
    if (parsed !== null) update(parsed)
  }

  // What the draft stands for: its number, none when empty, or - when it isn't one - the last number.
  const settle = () =>
    settleNumber(draft.value, value.value, syntax.value, params.value.min, params.value.max)

  const commit = (next: number | null) => {
    draft.value = null
    update(next)
    params.value.onChangeCommitted?.(next)
  }

  const handleBlur = () => {
    if (draft.value !== null) commit(settle())
  }

  const stepBy = (direction: 1 | -1, size = params.value.step) => {
    const { isFrozen, step, min, max, shouldSnapOnStep } = params.value
    if (isFrozen) return
    commit(stepNumber({ base: settle(), direction, size, step, min, max, shouldSnapOnStep }))
  }

  const handleKeydown = (event: KeyboardEvent) => {
    if (params.value.isFrozen) return
    const action = getNumberKeyAction(event, params.value)
    if (action === null) return
    if (action.type === 'commit') return commit(settle())
    event.preventDefault()
    if (action.type === 'step') return stepBy(action.direction, action.size)
    commit(action.value)
  }

  const stepState = computed(() =>
    getNumberStepState(value.value, params.value.isFrozen, params.value.min, params.value.max)
  )

  return { text, value, stepState, handleInput, handleBlur, handleKeydown, stepBy }
}
