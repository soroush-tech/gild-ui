'use client'

import type { ComponentType } from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import { appBarShouldForwardProp } from '@gild-ui/shared/styles/AppBar'
import { TextScope } from '../base'
import { useTheme } from '../engine/styleEngine'
import { Flex } from '../Flex'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { appBarStyles, appBarSystemProps } from './AppBar.styles'
import type { AppBarProps } from '../../../react/src/AppBar/AppBar.types'

// One element with Flex's style props, then its own; its `size` (`sm`, `md`, ...) and its `position`
// (which a phone draws differently) are its own, not the style props' `size` and `position`.
const AppBarRoot = styled(Flex, {
  name: 'AppBar',
  label: 'AppBar',
  shouldForwardProp: appBarShouldForwardProp,
  systemProps: appBarSystemProps,
  ownProps: ['size', 'position'],
})(...appBarStyles) as unknown as ComponentType<Record<string, unknown>>

/**
 * The bar at the top of a page or a screen: a `header` across the width, in a background of the theme
 * (`color`), with the shadow of its `elevation` (`4` by default) and the padding and text size of its
 * `size`. Its props are `@gild-ui/react`'s.
 */
export function AppBar({
  elevation = 4,
  size,
  children,
  style,
  className,
  ...rest
}: Readonly<AppBarProps>) {
  const theme = useTheme()
  const { fontSize } = theme.sizes[size ?? themeDefault(theme, 'size', 'md')]
  return (
    <AppBarRoot
      as="header"
      elevation={elevation}
      size={size}
      {...mergeOverrides({ style, className })}
      {...rest}
    >
      <TextScope fontSize={fontSize}>{children}</TextScope>
    </AppBarRoot>
  )
}
