'use client'

import { useTransitionTarget } from '../hooks/useTransitionTarget'
import { zoomMotion } from './Zoom.styles'
import type { ZoomProps } from './Zoom.types'

/**
 * Zooms one child in from nothing and out to nothing. The child holds a `ref` and takes a `style`; out,
 * it is hidden. A user who asked for less motion sees it change at once. Its props are
 * `@gild-ui/react`'s.
 */
export function Zoom(props: Readonly<ZoomProps>) {
  return useTransitionTarget(props, zoomMotion)
}
