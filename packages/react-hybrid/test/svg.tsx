import { createElement, type ReactNode } from 'react'

// The stand-in of the vector drawing library (`react-native-svg`) in the phone's run of the tests
// (`vitest.config.ts` answers the library with it): each element renders a plain element that names it,
// and keeps the props it was given, which `drawing` of `./drawing` reads.

type Props = Record<string, unknown>

const given = new WeakMap<Element, Props>()

/** The props a drawing element rendered with last. */
export const propsOfDrawing = (element: Element): Props => given.get(element) ?? {}

const element = (name: string) => {
  function Drawing(props: Props): ReactNode {
    return createElement(
      'div',
      {
        'data-drawing': name,
        ref: (node: Element | null) => {
          if (node) given.set(node, props)
        },
      },
      props.children as ReactNode
    )
  }
  Drawing.displayName = name
  return Drawing
}

export const Svg = element('Svg')
export const Path = element('Path')
export const Circle = element('Circle')
export const Rect = element('Rect')
export const Line = element('Line')
export const Polyline = element('Polyline')
