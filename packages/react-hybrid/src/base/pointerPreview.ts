import type { MouseEvent } from 'react'
import { isRtl } from '@gild-ui/shared/dom/isRtl'
import { getHoverValue } from '@gild-ui/shared/styles/Rating'
import type { PointerPreview } from './pointerPreview.types'

/** The web's: the row follows the mouse, and tells the step under it; a step has nothing of its own. */
export const pointerPreview: PointerPreview = ({ max, precision, onPreview, onEnd }) => ({
  row: {
    onMouseMove: (event: MouseEvent<HTMLElement>) => {
      const row = event.currentTarget
      const { left, right, width } = row.getBoundingClientRect()
      // A row with no width (not laid out) has no place for the pointer to be.
      if (width === 0) return
      const offset = isRtl(row) ? right - event.clientX : event.clientX - left
      onPreview(event, getHoverValue({ offset, width, max, precision }))
    },
    onMouseLeave: onEnd,
  },
  step: () => ({}),
})
