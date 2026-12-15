import { h, type FunctionalComponent, type SVGAttributes } from 'vue'
import { iconData, type IconData } from '@gild-ui/shared/icons/icons'
import type { IconName } from '@gild-ui/shared/props/Icon'

// The icons are data, written once for every platform in `@gild-ui/shared`; here each is a functional
// component that draws its svg with the attributes it is given.

const draw = ({ svg, shapes }: IconData): FunctionalComponent<SVGAttributes> => {
  const Glyph: FunctionalComponent<SVGAttributes> = (_props, { attrs }) =>
    h(
      'svg',
      { ...svg, ...attrs },
      shapes.map(([tag, attributes]) => h(tag, attributes))
    )
  Glyph.inheritAttrs = false
  return Glyph
}

/** Registry of available icons, keyed by name: each draws its svg with the attributes it is given. */
export const icons = Object.fromEntries(
  Object.entries(iconData).map(([name, data]) => [name, draw(data)])
) as Record<IconName, FunctionalComponent<SVGAttributes>>
