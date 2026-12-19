'use client'

import { useRef } from 'react'
import type { SlideDirection, SlideOwnProps } from '@gild-ui/shared/props/Slide'
import { getSlideMove, slideStyles, type SlideAxis } from '@gild-ui/shared/styles/Slide'
import { useStyleValue } from '../style/styled'
import { isRtl } from '../utils/isRtl'
import { useTransitionChild } from '../utils/useTransitionChild'
import type { TransitionProps } from '../utils/useTransition'

export type { SlideDirection } from '@gild-ui/shared/props/Slide'

export interface SlideProps extends TransitionProps, SlideOwnProps {}

// How far the node must move to be wholly outside the window, from where it is now, and along which axis.
const getMove = (node: HTMLElement, direction: SlideDirection) =>
  getSlideMove(node.getBoundingClientRect(), direction, isRtl(node), {
    width: window.innerWidth,
    height: window.innerHeight,
  })

/**
 * @description Slides one child in from an edge of the window and back out. The child holds a
 * `ref` and takes a `style`; out, it is hidden. Its way out is measured as it starts, so it
 * leaves the window from wherever it sits. A user who asked for less motion sees it change at
 * once.
 */
export function Slide({ direction = 'down', ...props }: Readonly<SlideProps>) {
  // The axis of the last move measured (none before the first), and its distance: one CSS variable,
  // so a child that takes its style as a class keeps one class wherever it leaves from.
  const axis = useRef<SlideAxis | ''>('')
  const [distance, setDistance] = useStyleValue(0, 'px')
  // The node measured as it is in its place - not where a move left it; the move's transform, in pixels.
  const measure = (node: HTMLElement) => {
    const { transform } = node.style
    node.style.transform = 'none'
    const move = getMove(node, direction)
    node.style.transform = transform
    axis.current = move.axis
    setDistance(move.distance)
    return `${move.axis}(${move.distance}px)`
  }
  return useTransitionChild(
    props,
    (context) =>
      slideStyles({ ...context, offset: axis.current && `${axis.current}(${distance})` }),
    {
      // Out of the window with no move, so it has somewhere to come from.
      onEnter: (node) => {
        const offset = measure(node)
        const { transition } = node.style
        node.style.transition = 'none'
        node.style.transform = offset
        node.getBoundingClientRect()
        node.style.transition = transition
      },
      // A child that is a component of the library does not get the style as an attribute but as
      // a class, which an inline value written above outranks: the move starts and ends here, on
      // the node, and its way out is the class's again.
      onEntering: (node) => {
        node.style.transform = 'none'
      },
      onExit: (node) => {
        measure(node)
        node.style.transform = ''
      },
    }
  )
}
