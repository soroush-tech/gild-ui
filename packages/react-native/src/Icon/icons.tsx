import { createElement, type ComponentType, type ReactNode } from 'react'
import { camelCased, iconData, type IconData, type IconShape } from '@gild-ui/shared/icons/icons'
import type { IconName } from '@gild-ui/shared/props/Icon'
import {
  Circle,
  Line,
  Path,
  Polyline,
  Rect,
  Svg,
  type ShapeProps,
  type SvgProps,
} from '../platform/svg'

export type { IconName }

// The icons are data, written once for every platform in `@gild-ui/shared`; here each is a component
// that draws its icon with the drawing elements of a phone, with their names of the attributes
// (`strokeWidth` for `stroke-width`).

const shapes: Record<IconShape[0], ComponentType<ShapeProps>> = {
  path: Path,
  circle: Circle,
  rect: Rect,
  line: Line,
  polyline: Polyline,
}

const draw = ({ svg, shapes: drawing }: IconData) => {
  // `xmlns` names the language of a document of the web; a phone draws without it.
  const { xmlns: _xmlns, ...attributes } = camelCased(svg)
  // The shapes are fixed children of the drawing, given one by one: they need no keys.
  return (props: SvgProps): ReactNode =>
    createElement(
      Svg,
      { ...attributes, ...props },
      ...drawing.map(([tag, shape]) => createElement(shapes[tag], camelCased(shape)))
    )
}

/** Registry of available icons, keyed by name: each draws its icon with the props it is given. */
export const icons = Object.fromEntries(
  Object.entries(iconData).map(([name, data]) => [name, draw(data)])
) as Record<IconName, (props: SvgProps) => ReactNode>
