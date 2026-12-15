import type { Base } from './types'

/** The props of `HiddenInput`: the name and the value a form sends. */
export interface HiddenInputProps {
  /** The name the value is sent under. */
  name?: string
  /** The value sent. */
  value?: string | number | readonly string[]
}

/** The declared type of `HiddenInput`, on both platforms. */
export type HiddenInputComponent = Base<HiddenInputProps>
