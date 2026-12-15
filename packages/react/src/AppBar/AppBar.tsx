import { styled } from '../style/styled'
import {
  appBarShouldForwardProp,
  appBarStyles,
  appBarSystemProps,
} from '@gild-ui/shared/styles/AppBar'
import { Flex } from '../Flex'
import type { AppBarProps, AppBarSize } from './AppBar.types'

type AppBarBaseProps = Omit<AppBarProps, 'size' | 'elevation'> & {
  size?: AppBarSize
  elevation: number
}

const AppBarBase = styled(Flex, {
  name: 'AppBar',
  label: 'AppBar',
  shouldForwardProp: appBarShouldForwardProp,
  systemProps: appBarSystemProps,
})<AppBarBaseProps>(...appBarStyles)

export function AppBar({ elevation = 4, size, style, className, ...rest }: Readonly<AppBarProps>) {
  return (
    <AppBarBase
      as="header"
      elevation={elevation}
      size={size}
      style={style}
      className={className}
      {...rest}
    />
  )
}
