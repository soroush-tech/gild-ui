import type { ReactNode } from 'react'

// The drawing elements of a phone: an `svg` and the shapes in it, from React Native's vector drawing
// library (`react-native-svg`), an optional peer of this package: `Icon` and `CircularProgress` draw
// through these names only, inside a view of their own that has the size, the place and the
// accessibility props. An app that imports neither does not need the library.

export { Circle, Line, Path, Polyline, Rect, Svg } from 'react-native-svg'

/** The attributes of a shape: its geometry and its paint, with the names of the drawing library. */
export type ShapeProps = Record<string, unknown>

/** The props of a drawing: its view box, its size, its paint and its shapes. */
export interface SvgProps {
  viewBox?: string
  width?: string | number
  height?: string | number
  /** The color `currentColor` is in the shapes. */
  color?: string
  fill?: string
  children?: ReactNode
  /** The other attributes of the drawing: its stroke, as the shapes take it. */
  [attribute: string]: unknown
}
