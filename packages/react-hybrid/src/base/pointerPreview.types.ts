import type { MouseEvent } from 'react'

/** What `pointerPreview` follows: a row of `max` steps of `precision`, and what it is told. */
export interface PointerPreviewOptions {
  /** How many items the row has. */
  max: number
  /** The least step of the value: `0.5` for halves. */
  precision: number
  /** The pointer is on the step of `value`: the web's hover, a phone's finger held on it. */
  onPreview: (event: MouseEvent<HTMLElement>, value: number) => void
  /** The pointer has left: the mouse leaves the row, or the finger lifts. */
  onEnd: (event: MouseEvent<HTMLElement>) => void
}

/** The props of the row, and of each step, that follow the pointer. */
export interface PointerPreviewProps {
  /** The row's: on the web its mouse, which tells the value under it along the row (right to left too). */
  row: Record<string, unknown>
  /** A step's: on a phone a finger held on it, which tells its value. */
  step: (value: number) => Record<string, unknown>
}

/**
 * The value a pointer previews along a row of steps (a rating): the step under the mouse on the web,
 * counted from the row's start edge; the step a finger holds on a phone, which has no hover.
 */
export type PointerPreview = (options: PointerPreviewOptions) => PointerPreviewProps
