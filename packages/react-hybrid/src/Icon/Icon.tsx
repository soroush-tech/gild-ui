'use client'

import type { ComponentType } from 'react'
import { camelCased, iconData } from '@gild-ui/shared/icons/icons'
import {
  iconColor,
  iconShouldForwardProp,
  iconSize,
  iconSystemProps,
} from '@gild-ui/shared/styles/Icon'
import { useColorScope } from '../base/ColorScope'
import { BaseSvg } from '../base/Svg'
import { useTheme } from '../engine/styleEngine'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import { iconShapes } from './icons'
import { iconStyles } from './Icon.styles'
import type { IconProps } from '@gild-ui/react-core/Icon/Icon.types'

const IconRoot = styled(BaseSvg, {
  name: 'Icon',
  label: 'icon',
  shouldForwardProp: iconShouldForwardProp,
  systemProps: systemParsers(iconSystemProps),
})(iconStyles) as ComponentType<Record<string, unknown>>

/**
 * A themeable icon from the registry: an `svg` on the web, the drawing library's on a phone, hidden
 * from the screen reader, in the colour of `theme.text[color]` and a size of the theme or any length.
 * Its props are `@gild-ui/react`'s.
 */
export function Icon({ name, color, size, style, className, ...rest }: Readonly<IconProps>) {
  const theme = useTheme()
  const resolvedSize = iconSize(theme, size)
  const scope = useColorScope()
  const tone = iconColor(theme, color)
  const data = iconData[name]
  return (
    <IconRoot
      {...camelCased(data.svg)}
      // A stroked icon fills nothing; any other takes the colour, over the fill its asset bakes in.
      fill={data.svg.fill === 'none' ? 'none' : 'currentColor'}
      // A phone's drawing is given its colour: `inherit` is the colour around it (a `ColorScope`, else
      // the text's), as the web's CSS `color` inherits it.
      currentColor={tone === 'inherit' ? (scope ?? theme.text.initial) : theme.text[tone]}
      color={tone}
      width={resolvedSize}
      height={resolvedSize}
      aria-hidden
      {...rest}
      {...mergeOverrides({ style, className })}
    >
      {iconShapes(data)}
    </IconRoot>
  )
}
