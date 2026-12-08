import type { DescribeChild, NativeRole } from './describeChild.types'

/** A phone describes the child by its hint, a text alone, the whole time: it has no `aria-describedby`. */
export const describeChild: DescribeChild = ({ text }) => ({
  childProps: typeof text === 'string' ? { accessibilityHint: text } : {},
  element: null,
})

// The roles of the web a phone lacks, as the nearest it has.
const ROLES: Record<string, string> = { menuitemradio: 'radio', menuitemcheckbox: 'checkbox' }

/** A phone is told a menu's radio and check rows as a radio and a checkbox: it has no `menuitem*` roles. */
export const nativeRole: NativeRole = (role) => (role === undefined ? role : (ROLES[role] ?? role))
