import type { KeepFocusProps, UseFieldFrame } from './keepFocus.types'

/** A press of the mouse on the web, kept from moving the focus. */
export const keepFocusProps: KeepFocusProps = {
  onMouseDown: (event) => event.preventDefault(),
}

/** A press of the mouse in the frame, on anything but the field: the focus kept, and put in the field. */
export const useFieldFrame: UseFieldFrame = (field) => ({
  onMouseDown: (event) => {
    const element = field.current as HTMLElement
    if (event.target === element) return
    event.preventDefault()
    element.focus()
  },
})
