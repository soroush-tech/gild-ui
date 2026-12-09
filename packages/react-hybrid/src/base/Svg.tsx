import { createElement } from 'react'
import type { BaseShapeComponent, BaseSvgComponent, BaseSvgProps } from './Svg.types'

// A drawing of the web: an `svg` element and the shapes in it, as they are. Its colour is the CSS
// `color` of the element, which `currentColor` reads: the `currentColor` prop is a phone's alone.

/** A drawing: an `svg` element. */
export const BaseSvg: BaseSvgComponent = ({
  currentColor: _currentColor,
  ...props
}: BaseSvgProps) => createElement('svg', props)

/** A path of the drawing. */
export const BasePath: BaseShapeComponent<SVGPathElement> = (props) => createElement('path', props)
/** A circle of the drawing. */
export const BaseCircle: BaseShapeComponent<SVGCircleElement> = (props) =>
  createElement('circle', props)
/** A rectangle of the drawing. */
export const BaseRect: BaseShapeComponent<SVGRectElement> = (props) => createElement('rect', props)
/** A line of the drawing. */
export const BaseLine: BaseShapeComponent<SVGLineElement> = (props) => createElement('line', props)
/** A line of several segments of the drawing. */
export const BasePolyline: BaseShapeComponent<SVGPolylineElement> = (props) =>
  createElement('polyline', props)
