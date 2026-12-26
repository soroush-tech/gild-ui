import { styled } from '@gild-ui/react-core/style/styled'
import {
  appBarShouldForwardProp,
  appBarStyles,
  appBarSystemProps,
} from '@gild-ui/shared/styles/AppBar'
import { Flex } from '@gild-ui/react-core/Flex'
import type { AppBarProps, AppBarSize } from '@gild-ui/react-core/AppBar/AppBar.types'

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
