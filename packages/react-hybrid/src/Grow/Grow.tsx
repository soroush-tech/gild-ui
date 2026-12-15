'use client'

import { useTransitionTarget } from '../hooks/useTransitionTarget'
import { growMotion } from './Grow.styles'
import type { GrowProps } from './Grow.types'

/**
 * Grows one child in from a little smaller, fading as it does, and shrinks it out. The child holds a
 * `ref` and takes a `style`; out, it is hidden. A user who asked for less motion sees it change at once.
 * Its props are `@gild-ui/react`'s.
 */
export function Grow(props: Readonly<GrowProps>) {
  return useTransitionTarget(props, growMotion)
}
