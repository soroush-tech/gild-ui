import type { SharedStyleObject } from '../../engine/styleEngine'

/**
 * Shrink-wraps the trigger, so its box is the trigger's - the list is placed against it: an inline box
 * on the web, a row as wide as the trigger on a phone.
 */
export const menuRootStyles: SharedStyleObject = {
  flexDirection: 'row',
  alignSelf: 'flex-start',
  web: { display: 'inline-flex' },
}
