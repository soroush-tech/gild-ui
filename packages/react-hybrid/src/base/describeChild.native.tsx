import type { DescribeChild, NativeRole } from './describeChild.types'

/** A phone describes the child by its hint, a text alone, the whole time: it has no `aria-describedby`. */
export const describeChild: DescribeChild = ({ text }) => ({
  childProps: typeof text === 'string' ? { accessibilityHint: text } : {},
  element: null,
})

// The roles of the web a phone lacks, as the nearest it has.
const ROLES: Record<string, string> = {
  menuitemradio: 'radio',
  menuitemcheckbox: 'checkbox',
  listbox: 'list',
}

/**
 * A phone is told a menu's radio and check rows as a radio and a checkbox, and a list of options as a
 * list: it has no `menuitem*` and no `listbox` roles.
 */
export const nativeRole: NativeRole = (role) => (role === undefined ? role : (ROLES[role] ?? role))
