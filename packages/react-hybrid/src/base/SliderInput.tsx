import { createElement, type ChangeEvent, type KeyboardEvent } from 'react'
import { isRangeKey } from '@gild-ui/shared/styles/RangeInput'
import type { SliderInputComponent, SliderInputProps } from './SliderInput.types'

/**
 * A thumb of a slider on the web: a native `<input type="range">`, which the keyboard and the screen
 * reader use as the platform's slider, and which the component's styles hide over the thumb it draws.
 * A key that moves the thumb is told (`onKey`) and kept from the input, which would move by itself; a
 * value assistive technology sets on the input is told as it is (`onValue`).
 */
export const SliderInput: SliderInputComponent = ({
  index,
  onKey,
  onValue,
  accessibilityLabel: _accessibilityLabel,
  ...props
}: SliderInputProps) =>
  createElement('input', {
    ...props,
    type: 'range',
    'data-index': index,
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
      if (!isRangeKey(event.key)) return
      event.preventDefault()
      onKey(index, event.key, event.shiftKey, event)
    },
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      onValue(index, event.currentTarget.valueAsNumber, event),
  })
