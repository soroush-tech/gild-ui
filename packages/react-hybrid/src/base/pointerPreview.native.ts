import type { MouseEvent } from 'react'
import type { PointerPreview } from './pointerPreview.types'

/** A phone's: a finger held on a step tells its value, and lifting it ends; the row has no hover. */
export const pointerPreview: PointerPreview = ({ onPreview, onEnd }) => ({
  row: {},
  step: (value) => ({
    onPressIn: (event: MouseEvent<HTMLElement>) => onPreview(event, value),
    onPressOut: onEnd,
  }),
})
