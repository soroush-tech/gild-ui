// The declaration of the seam that keeps the focus where it is when a control is pressed: its web
// file and its `.native` file are both annotated with this type.

/**
 * The props of a pressable that leaves the focus where it is when it is pressed (a field's step button,
 * which the field keeps the focus of): on the web a press of the mouse is kept from moving the focus;
 * a phone's press moves no focus, and they are none.
 */
export interface KeepFocusProps {
  onMouseDown?: (event: { preventDefault: () => void }) => void
}
