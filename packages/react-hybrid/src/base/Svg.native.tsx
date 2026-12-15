import { createElement, type ComponentType, type ReactNode } from 'react'
import { View } from 'react-native'
import { Circle, Line, Path, Polyline, Rect, Svg } from 'react-native-svg'
import type { BaseShapeComponent, BaseSvgComponent } from './Svg.types'

// A drawing of a phone, made with React Native's vector drawing library (`react-native-svg`), an
// optional peer: a view that has the style, the place and the accessibility props, and the drawing in
// it, as large as the view unless a size is given. A phone has no `currentColor` of its own: the
// drawing is given the colour it stands for. The shapes take their attributes, and no style.

type Props = Record<string, unknown>

/** What the view around the drawing takes: what a screen reader and a test read, its handlers and its style. */
const isViewProp = (name: string) =>
  /^(?:aria-|accessibility[A-Z]|on[A-Z])/.test(name) ||
  ['style', 'ref', 'role', 'id', 'nativeID', 'testID', 'pointerEvents'].includes(name)

/** What the drawing library does not read: the web's class, `data-*` and namespace, and a key with no value. */
const isDrawn = ([name, value]: [string, unknown]) =>
  value !== undefined && name !== 'className' && name !== 'xmlns' && !name.startsWith('data-')

const partition = (props: Props) => {
  const entries = Object.entries(props).filter(isDrawn)
  return {
    view: Object.fromEntries(entries.filter(([name]) => isViewProp(name))),
    drawing: Object.fromEntries(entries.filter(([name]) => !isViewProp(name))),
  }
}

/** A drawing: a view, and the library's `Svg` in it. */
export const BaseSvg: BaseSvgComponent = ({
  currentColor,
  children,
  width = '100%',
  height = '100%',
  ...props
}) => {
  const { 'data-testid': testID, ...rest } = props as Props
  const { view, drawing } = partition({ ...rest, testID })
  return createElement(
    View,
    view,
    createElement(
      Svg as ComponentType<Props>,
      { ...drawing, width, height, ...(currentColor !== undefined && { color: currentColor }) },
      children as ReactNode
    )
  )
}

/** A shape of the drawing: the library's, given the attributes, without a style. */
const drawShape = (Shape: unknown, { children, ...props }: Props) =>
  createElement(Shape as ComponentType<Props>, partition(props).drawing, children as ReactNode)

/** A path of the drawing. */
export const BasePath: BaseShapeComponent<SVGPathElement> = (props) => drawShape(Path, props)
/** A circle of the drawing. */
export const BaseCircle: BaseShapeComponent<SVGCircleElement> = (props) => drawShape(Circle, props)
/** A rectangle of the drawing. */
export const BaseRect: BaseShapeComponent<SVGRectElement> = (props) => drawShape(Rect, props)
/** A line of the drawing. */
export const BaseLine: BaseShapeComponent<SVGLineElement> = (props) => drawShape(Line, props)
/** A line of several segments of the drawing. */
export const BasePolyline: BaseShapeComponent<SVGPolylineElement> = (props) =>
  drawShape(Polyline, props)
