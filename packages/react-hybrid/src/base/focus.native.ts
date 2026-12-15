import type { FocusFirstIn, KeyBinding, UseKeyActions, UseRovingFocus } from './focus.types'

// A phone's focus is the screen reader's, which goes from one element to the next by its own gestures,
// and a hardware keyboard's arrows move it by the platform's rule: the group is given nothing.
const none: KeyBinding = {}

/** Nothing on a phone: the screen reader's gestures move among the items. */
export const useRovingFocus: UseRovingFocus = () => none

/** Nothing on a phone: the screen reader keeps its place. */
export const focusFirstIn: FocusFirstIn = () => {}

/** Nothing on a phone: its views report no keys. */
export const useKeyActions: UseKeyActions = () => none
