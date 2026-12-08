'use client'

import { useState, type ChangeEvent, type KeyboardEvent, type SyntheticEvent } from 'react'
import { useControlled } from '@gild-ui/hooks/useControlled'
import {
  autocompleteEmptyValue,
  createAutocomplete,
  type AutocompleteParams,
} from '@gild-ui/shared/styles/Autocomplete'
import type { AutocompleteValue } from '@gild-ui/shared/props/Autocomplete'

export type {
  AutocompleteChangeReason,
  AutocompleteInputReason,
  AutocompleteValue,
} from '@gild-ui/shared/props/Autocomplete'

export interface UseAutocompleteParams<
  T,
  Multiple extends boolean | undefined,
> extends AutocompleteParams<T, Multiple, SyntheticEvent> {
  value?: AutocompleteValue<T, Multiple>
  defaultValue?: AutocompleteValue<T, Multiple>
}

/**
 * The state of an autocomplete in React: `createAutocomplete` of `@gild-ui/shared` over React's state
 * - its value (its own or its owner's), the typed text, whether the list is open and the highlighted
 * option - with the handlers of its input.
 */
export function useAutocomplete<T, Multiple extends boolean | undefined = false>({
  value: valueProp,
  defaultValue,
  ...params
}: Readonly<UseAutocompleteParams<T, Multiple>>) {
  const [value, setValue] = useControlled<AutocompleteValue<T, Multiple> | undefined>({
    controlled: valueProp,
    default: defaultValue ?? autocompleteEmptyValue<T, Multiple>(params.multiple),
  })
  const [typed, setTyped] = useState<string | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [highlight, setHighlight] = useState(-1)

  const state = createAutocomplete<T, Multiple, SyntheticEvent>(params, {
    value: value as AutocompleteValue<T, Multiple>,
    setValue,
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
      onChange: (event: ChangeEvent<HTMLInputElement>) => state.input(event, event.target.value),
      onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => state.keyDown(event),
      onBlur: (event: SyntheticEvent) => state.blur(event),
    },
  }
}
