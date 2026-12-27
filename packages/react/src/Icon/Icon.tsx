import { type ComponentType, type ElementType } from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import {
  iconColor,
  iconShouldForwardProp,
  iconSize,
  iconStyles,
  iconSystemProps,
} from '@gild-ui/shared/styles/Icon'
import { icons } from './icons'
import type { IconProps } from '@gild-ui/react-core/Icon/Icon.types'

const StyledIcon = styled('svg', {
  name: 'Icon',
  label: 'icon',
  shouldForwardProp: iconShouldForwardProp,
  systemProps: iconSystemProps,
})(iconStyles) as ComponentType<Omit<IconProps, 'name'> & { as?: ElementType }>

export function Icon({ name, color, size, style, className, ...rest }: Readonly<IconProps>) {
  const theme = useTheme()
  const resolvedSize = iconSize(theme, size)
  return (
    <StyledIcon
      as={icons[name]}
      color={iconColor(theme, color)}
      width={resolvedSize}
      height={resolvedSize}
      aria-hidden
      style={style}
      className={className}
      {...rest}
    />
  )
}
