import { createElement, type ReactElement, type SVGProps } from 'react'
import { camelCased, iconData, type IconData } from '@gild-ui/shared/icons/icons'
import type { IconName } from '@gild-ui/shared/props/Icon'

export type { IconName }

// The icons are data, written once for every platform in `@gild-ui/shared`; here each is a component
// that draws its svg, with React's names of the attributes (`strokeWidth` for `stroke-width`).

const draw =
  ({ svg, shapes }: IconData) =>
  (props: SVGProps<SVGSVGElement>): ReactElement =>
    createElement(
      'svg',
      { ...camelCased(svg), ...props },
      ...shapes.map(([tag, attributes]) => createElement(tag, camelCased(attributes)))
    )

/** Registry of available icons, keyed by name: each draws its svg with the props it is given. */
export const icons = Object.fromEntries(
  Object.entries(iconData).map(([name, data]) => [name, draw(data)])
) as Record<IconName, (props: SVGProps<SVGSVGElement>) => ReactElement>
