import type { FocusSliderInput } from './SliderInput.types'

/** Focuses the web's input, as a press on its thumb does. */
export const focusSliderInput: FocusSliderInput = (element) =>
  (element as HTMLInputElement).focus({ preventScroll: true })
