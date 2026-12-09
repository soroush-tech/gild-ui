import type { ScrollbarDrag, UseScrollbarDrag } from './scrollbarDrag.types'

const NO_DRAG: ScrollbarDrag = { isDragging: false }

/** A phone's finger scrolls the content itself: its drawn scrollbar is never dragged. */
export const useScrollbarDrag: UseScrollbarDrag = () => NO_DRAG
