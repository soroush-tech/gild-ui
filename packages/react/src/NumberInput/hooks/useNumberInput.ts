'use client'

import { useMemo, useState, type ChangeEvent, type KeyboardEvent } from 'react'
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

/**
 * A number field's state: the number (controlled or not), the text the user is typing - which
 * is theirs until it is committed on blur or Enter - and the steps by key and by button. A
 * number typed is told at once; one outside the range is clamped when it is committed.
 */
export function useNumberInput({
  value: valueProp,
  defaultValue,
  onChange,
  onChangeCommitted,
  min,
  max,
  step,
  smallStep,
  largeStep,
  format,
  locale,
  shouldSnapOnStep,
  isFrozen,
}: UseNumberInputParams) {
  // Its own number until its owner takes it over. Written here, not with the hooks package: the
  // phone's NumberInput compiles this hook in, and that package depends on no hooks package.
  const [ownValue, setOwnValue] = useState<number | null>(defaultValue ?? null)
  const value = valueProp === undefined ? ownValue : valueProp
  const [draft, setDraft] = useState<string | null>(null)
  const syntax = useMemo(() => getNumberSyntax(locale, format), [locale, format])
  const text = draft ?? (value === null ? '' : formatNumber(value, locale, format))

  const update = (next: number | null) => {
    if (next === value) return
    setOwnValue(next)
    onChange?.(next)
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const typed = event.currentTarget.value
    setDraft(typed)
    if (typed.trim() === '') return update(null)
    const parsed = parseNumber(typed, syntax)
    // Text that isn't a number yet - a lone minus - is left to be finished.
    if (parsed !== null) update(parsed)
  }

  // What the draft stands for: its number, none when empty, or - when it isn't one - the last number.
  const settle = () => settleNumber(draft, value, syntax, min, max)

  const commit = (next: number | null) => {
    setDraft(null)
    update(next)
    onChangeCommitted?.(next)
  }

  const handleBlur = () => {
    if (draft !== null) commit(settle())
  }

  const stepBy = (direction: 1 | -1, size = step) => {
    if (isFrozen) return
    commit(stepNumber({ base: settle(), direction, size, step, min, max, shouldSnapOnStep }))
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (isFrozen) return
    const action = getNumberKeyAction(event, { step, smallStep, largeStep, min, max })
    if (action === null) return
    if (action.type === 'commit') return commit(settle())
    event.preventDefault()
    if (action.type === 'step') return stepBy(action.direction, action.size)
    commit(action.value)
  }

  return {
    text,
    value,
    ...getNumberStepState(value, isFrozen, min, max),
    handleChange,
    handleBlur,
    handleKeyDown,
    stepBy,
  }
}
