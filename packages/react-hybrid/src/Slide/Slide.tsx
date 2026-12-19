'use client'

import { useLiveNumber, useWindowSize } from '../base'
import { useTransitionTarget } from '../hooks/useTransitionTarget'
import { slideMotion, slideOut } from './Slide.styles'
import type { SlideProps } from './Slide.types'

/**
 * Slides one child in from an edge of the window and back out. The child holds a `ref` and takes a
 * `style`; out, it is a whole window away toward its edge, outside the window from wherever it sits, and
 * hidden. Right to left, the `rtl()` plugin of `configure` mirrors the edge. A user who asked for less
 * motion sees it change at once. Its props are `@gild-ui/react`'s.
 */
export function Slide({ direction = 'down', ...props }: Readonly<SlideProps>) {
  const [axis, out] = slideOut(direction, useWindowSize())
  // How far out it is follows the window: one CSS variable on the web, so the move's class stays the
  // same as the window changes size.
  const distance = useLiveNumber(out)
  return useTransitionTarget(props, (context) => slideMotion(context, axis, distance))
}
