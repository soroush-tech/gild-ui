import type { SharedStyleObject } from '../engine/styleEngine'

const hidden = { display: 'none' } as const

/**
 * The web's selectors that show the drawing of the input's state (by the classes of `radioIconClasses`):
 * the native input's, so a radio a group unchecks by its `name` shows it with no event of its own.
 */
export const radioMarkRules: SharedStyleObject = {
  web: {
    '& input:not(:checked) ~ span > .rb-checked': hidden,
    '& input:checked ~ span > .rb-unchecked': hidden,
  },
}
