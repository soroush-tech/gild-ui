import type { KeepFocusProps } from './keepFocus.types'

/** A press of the mouse on the web, kept from moving the focus. */
export const keepFocusProps: KeepFocusProps = {
  onMouseDown: (event) => event.preventDefault(),
}
