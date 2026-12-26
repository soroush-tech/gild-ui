'use client'

import { ButtonGroupFrame } from './ButtonGroupFrame'
import { ButtonGroupRoot } from './buttonGroupParts'
import type { ButtonGroupProps } from '@gild-ui/react-core/ButtonGroup/ButtonGroup.types'

/**
 * Groups related `Button` children into one joined cluster (a `group` to the screen reader) and gives
 * them `variant`, `color`, `size`, `disabled` and `fullWidth` through `ButtonGroupContext` (a child's
 * own props win). Each child is told its place in the group, and a button draws it: the group's radius
 * on its outer corners, one seam between two. A `div` on the web, the platform's view on a phone. Its
 * props are `@gild-ui/react`'s.
 */
export function ButtonGroup(props: Readonly<ButtonGroupProps>) {
  return <ButtonGroupFrame root={ButtonGroupRoot} {...props} />
}
