import { createElement, type ReactNode } from 'react'
import type { ShapeProps, SvgProps } from '../platform/svg'

// The stand-in of the vector drawing library in the tests (`vitest.config.ts` answers `react-native-svg`
// with it, and a test may mock `../platform/svg` with it): each element renders a plain element and
// records the props it was given, as the stand-in of `react-native` does.

type Props = Record<string, unknown>

const drawings = new Map<string, Props[]>()

/** The props of each drawing element of this name rendered so far, in the order they rendered. */
export const drawn = (name: string): Props[] => drawings.get(name) ?? []

/** Forgets the drawing elements rendered so far. */
export const forgetDrawings = () => drawings.clear()

const element =
  (name: string) =>
  (props: SvgProps | ShapeProps): ReactNode => {
    drawings.set(name, [...drawn(name), props])
    return createElement('div', { 'data-drawing': name }, (props as SvgProps).children)
  }

export const Svg = element('Svg')
export const Path = element('Path')
export const Circle = element('Circle')
export const Rect = element('Rect')
export const Line = element('Line')
export const Polyline = element('Polyline')
