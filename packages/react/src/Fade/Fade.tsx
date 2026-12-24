'use client'

import { fadeStyles } from '@gild-ui/shared/styles/Fade'
import { useTransitionChild } from '../utils/useTransitionChild'
import type { FadeProps } from '@gild-ui/react-core/Fade/Fade.types'

export type { FadeProps } from '@gild-ui/react-core/Fade/Fade.types'

/**
 * @description Fades one child in and out by its opacity. The child holds a `ref` and takes a
 * `style`; out, it is hidden, so it takes no click or focus. A user who asked for less motion sees
 * it change at once.
 */
export function Fade(props: Readonly<FadeProps>) {
  return useTransitionChild(props, fadeStyles)
}
