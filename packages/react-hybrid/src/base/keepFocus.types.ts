import type { RefObject } from 'react'

// The declaration of the seam that keeps the focus where it is when a control is pressed: its web
// file and its `.native` file are both annotated with these types.

/**
 * The props of a pressable that leaves the focus where it is when it is pressed (a field's step button,
 * which the field keeps the focus of): on the web a press of the mouse is kept from moving the focus;
 * a phone's press moves no focus, and they are none.
 */
export interface KeepFocusProps {
  onMouseDown?: (event: { preventDefault: () => void }) => void
}

/** The props of the frame around a field: what a press of the mouse in it does with the focus. */
export interface FieldFrameFocusProps {
  onMouseDown?: (event: { target: unknown; preventDefault: () => void }) => void
}

/**
 * The props of the frame around a field (a field among its chips and controls): on the web a press of
 * the mouse anywhere in the frame but on the field keeps the focus from leaving and puts it in the
 * field (`field`, what the field's `ref` holds), so a press of a control or a gap is no blur of the
 * field; a phone's finger presses the field or the control itself, and they are none. A hook by its
 * name only: it keeps nothing, and reads the field's ref only in the press.
 */
export type UseFieldFrame = (field: RefObject<unknown>) => FieldFrameFocusProps
