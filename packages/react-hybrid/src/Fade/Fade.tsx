'use client'

import { useTransitionTarget } from '../hooks/useTransitionTarget'
import { fadeMotion } from './Fade.styles'
import type { FadeProps } from './Fade.types'

/**
 * Fades one child in and out by its opacity. The child holds a `ref` and takes a `style`; out, it is
 * hidden, so it takes no press or focus. A user who asked for less motion sees it change at once. Its
 * props are `@gild-ui/react`'s.
 */
export function Fade(props: Readonly<FadeProps>) {
  return useTransitionTarget(props, fadeMotion)
}
