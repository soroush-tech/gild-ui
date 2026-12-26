import { createElement, useContext, type ComponentType } from 'react'
import { layout, space } from '@soroush.tech/styled-system'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { iconData } from '@gild-ui/shared/icons/icons'
import { iconColor, iconShouldForwardProp, iconSize } from '@gild-ui/shared/styles/Icon'
import type { IconProps } from '@gild-ui/react-core/Icon/Icon.types'
import { icons } from './icons'
import { IconToneContext } from './IconTone'

// The phone's Icon, over the same props and the same icons as the web's: a view of the icon's size,
// hidden from the screen reader, and the icon's drawing in it, in the color of the theme. A phone has
// no CSS to win over the fill an icon's asset bakes in: the drawing is given the color instead. Nor has it
// a color to inherit: `inherit` is the color a component around it gives (`IconToneContext`), else the
// color of the text.

const IconRoot = styled('div', {
  name: 'Icon',
  label: 'icon',
  shouldForwardProp: iconShouldForwardProp,
  systemProps: [layout, space],
})({}) as ComponentType<Record<string, unknown>>

export function Icon({ name, color, size, style, className, ...rest }: Readonly<IconProps>) {
  const theme = useTheme()
  const resolvedSize = iconSize(theme, size)
  const inherited = useContext(IconToneContext)
  const token = iconColor(theme, color)
  const tone = token === 'inherit' ? (inherited ?? theme.text.initial) : theme.text[token]
  return (
    <IconRoot
      width={resolvedSize}
      height={resolvedSize}
      aria-hidden
      {...rest}
      {...mergeOverrides({ style, className })}
    >
      {createElement(icons[name], {
        // The drawing fills the view, whatever width its asset has.
        width: '100%',
        height: '100%',
        color: tone,
        fill: iconData[name].svg.fill === 'none' ? 'none' : tone,
      })}
    </IconRoot>
  )
}
