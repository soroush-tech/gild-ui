'use client'

import { growStyles } from '@gild-ui/shared/styles/Grow'
import { useTransitionChild } from '../utils/useTransitionChild'
import type { GrowProps } from '@gild-ui/react-core/Grow/Grow.types'

export type { GrowProps } from '@gild-ui/react-core/Grow/Grow.types'

/**
 * @description Grows one child in from a little smaller, fading as it does, and shrinks it out.
 * The child holds a `ref` and takes a `style`; out, it is hidden. A user who asked for less
 * motion sees it change at once.
 */
export function Grow(props: Readonly<GrowProps>) {
  return useTransitionChild(props, growStyles)
}
