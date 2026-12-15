/** What `adjustableProps` makes an element of: a value a phone's screen reader steps up and down. */
export interface AdjustableOptions<V> {
  /** The value now, between `min` and `max`. */
  value: number
  min: number
  max: number
  /** What the screen reader says for the value. */
  text?: string
  /** Where the increment action takes the value; `undefined` where it goes nowhere. */
  increment?: V
  /** Where the decrement action takes the value; `undefined` where it goes nowhere. */
  decrement?: V
  /** Takes no action: a phone's screen reader is told so, and given none. */
  disabled?: boolean
  /** Called with the action's event and the value it takes the element to. */
  onChange: (event: object, value: V) => void
}

/**
 * The props that make an element adjustable for a phone's screen reader: its role, its value and range
 * (`aria-value*`), and the increment and decrement actions (a swipe up or down), which go to the values
 * they are given. The web's keys step its own controls (radios, a range input): none there.
 */
export type AdjustableProps = <V>(options: AdjustableOptions<V>) => Record<string, unknown>
