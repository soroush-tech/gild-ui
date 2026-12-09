import type { KeepFocusProps, UseFieldFrame } from './keepFocus.types'

/** A phone's press moves no focus: nothing to keep. */
export const keepFocusProps: KeepFocusProps = {}

/** A phone's finger presses the field or the control itself: nothing to keep. */
export const useFieldFrame: UseFieldFrame = () => ({})
