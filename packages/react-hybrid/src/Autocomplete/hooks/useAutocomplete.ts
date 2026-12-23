'use client'

import { useState, type ChangeEvent, type SyntheticEvent } from 'react'
import {
  autocompleteEmptyValue,
  createAutocomplete,
  type AutocompleteKeyEvent,
  type AutocompleteParams,
} from '@gild-ui/shared/styles/Autocomplete'
import type { AutocompleteValue } from '@gild-ui/shared/props/Autocomplete'

/** What the state of an autocomplete is made from: its options, how they are read, its listeners and its value. */
export interface UseAutocompleteParams<
  T,
  Multiple extends boolean | undefined,
> extends AutocompleteParams<T, Multiple, SyntheticEvent> {
  /** The value, its owner's: left `undefined`, the field keeps its own. */
  value?: AutocompleteValue<T, Multiple>
  /** The field's own value at first. */
  defaultValue?: AutocompleteValue<T, Multiple>
}

/**
 * The state of an autocomplete in React, on both platforms: `createAutocomplete` of `@gild-ui/shared`
 * over React's state (its value, its owner's or its own, the typed text, whether the list is open and
 * the highlighted option), with the handlers of its field. A phone's field reports its Backspace and its
 * submit as a key down (`{ key }`), so one key handler serves both.
 */
export function useAutocomplete<T, Multiple extends boolean | undefined = false>({
  value,
  defaultValue,
  ...params
}: Readonly<UseAutocompleteParams<T, Multiple>>) {
  const [own, setOwn] = useState<AutocompleteValue<T, Multiple>>(
    () => defaultValue ?? autocompleteEmptyValue<T, Multiple>(params.multiple)
  )
  const [typed, setTyped] = useState<string | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [highlight, setHighlight] = useState(-1)

  const state = createAutocomplete<T, Multiple, SyntheticEvent>(params, {
    value: value === undefined ? own : value,
    setValue: setOwn,
    typed,
    setTyped,
    isOpen,
    setIsOpen,
    highlight,
    setHighlight,
  })

  return {
    ...state,
    handlers: {
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        state.input(event, event.target.value),
      onKeyDown: (event: SyntheticEvent & AutocompleteKeyEvent) => state.keyDown(event),
      onBlur: (event: SyntheticEvent) => state.blur(event),
    },
  }
}
