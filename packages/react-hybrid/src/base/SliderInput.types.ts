import type { InputHTMLAttributes, Ref } from 'react'
import type { Base } from './types'

/**
 * The props of `SliderInput`, the element of one thumb of a slider that the keyboard and the screen
 * reader use: the attributes of an input of the web (its name, `aria-*`, `data-*`, a class), the thumb's
 * value and range, and what a key or the screen reader asks. `onKey` and `onValue` are given the thumb's
 * `index`, so one function serves every thumb.
 */
export interface SliderInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'style' | 'type' | 'value' | 'min' | 'max' | 'step' | 'onChange' | 'onKeyDown'
> {
  /** The thumb's place among the thumbs. */
  index: number
  /** The thumb's value. */
  value: number
  min: number
  max: number
  /** The step of the web's input; `'any'` when the value moves between marks. */
  step: number | 'any'
  /**
   * A key that moves the thumb: an arrow, Page Up or Down, Home or End on the web (the input does not
   * move by itself), and a phone's screen reader's increment (`ArrowUp`) and decrement (`ArrowDown`).
   */
  onKey: (index: number, key: string, shiftKey: boolean, event: object) => void
  /** A value the web's input was set to by itself, by assistive technology; a phone has none. */
  onValue: (index: number, value: number, event: object) => void
  /** The name a phone's screen reader gives the thumb when it has no `aria-label`; the web names it by `aria-labelledby`. */
  accessibilityLabel?: string
  /** The web's input, which takes the focus; nothing on a phone. */
  ref?: Ref<HTMLInputElement>
  /** A style of the engine: the class on the web, the style array on a phone. */
  style?: unknown
}

/** The declared type of `SliderInput`, on both platforms. */
export type SliderInputComponent = Base<SliderInputProps>

/**
 * Gives the keyboard's focus to the element of a `SliderInput` (what its `ref` holds), with no scroll:
 * the web's input; a phone's screen reader moves by itself.
 */
export type FocusSliderInput = (element: unknown) => void
