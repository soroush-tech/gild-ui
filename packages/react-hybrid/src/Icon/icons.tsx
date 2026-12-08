import { createElement, type ReactElement } from 'react'
import { camelCased, iconData, type IconData, type IconShape } from '@gild-ui/shared/icons/icons'
import type { IconName } from '@gild-ui/shared/props/Icon'
import { BaseCircle, BaseLine, BasePath, BasePolyline, BaseRect, BaseSvg } from '../base/Svg'
import type { BaseShapeComponent, BaseSvgProps } from '../base/Svg.types'

export type { IconName }

// The icons are data, written once for every platform in `@gild-ui/shared`; here each is drawn with the
// drawing base elements, with React's names of the attributes (`strokeWidth` for `stroke-width`): an
// `svg` element on the web, the drawing library's on a phone.

const SHAPES: Record<IconShape[0], BaseShapeComponent<SVGElement>> = {
  path: BasePath,
  circle: BaseCircle,
  rect: BaseRect,
  line: BaseLine,
  polyline: BasePolyline,
}

/** The shapes of an icon, in order: the children of its drawing. */
export const iconShapes = ({ shapes }: IconData): ReactElement[] =>
  // The shapes are fixed, never reordered: their place is their key.
  shapes.map(([tag, attributes], index) =>
    createElement(SHAPES[tag], { key: index, ...camelCased(attributes) })
  )

const draw =
  (data: IconData) =>
  (props: BaseSvgProps): ReactElement =>
    createElement(BaseSvg, { ...camelCased(data.svg), ...props }, iconShapes(data))

/** Registry of available icons, keyed by name: each draws its icon with the props it is given. */
export const icons = Object.fromEntries(
  Object.entries(iconData).map(([name, data]) => [name, draw(data)])
) as Record<IconName, (props: BaseSvgProps) => ReactElement>
