'use client'

import type { ComponentType } from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import { paperShouldForwardProp } from '@gild-ui/shared/styles/Paper'
import { useTheme } from '../engine/styleEngine'
import { Flex } from '../Flex'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { paperStyles } from './Paper.styles'
import type { PaperProps } from '../../../react/src/Paper/Paper.types'

const PaperRoot = styled(Flex, {
  name: 'Paper',
  label: 'paper',
  shouldForwardProp: paperShouldForwardProp,
})(...paperStyles) as unknown as ComponentType<Record<string, unknown>>

/**
 * A surface of the theme: a column with the background (`theme.defaults.surfaceBg`), the corners
 * (`theme.defaults.surfaceRadius`), a padding of `2` and the shadow of its `elevation`. Its props are
 * `@gild-ui/react`'s.
 */
export function Paper({
  elevation = 1,
  p = 2,
  bg,
  borderRadius,
  style,
  className,
  ...rest
}: Readonly<PaperProps>) {
  const theme = useTheme()
  return (
    <PaperRoot
      elevation={elevation}
      p={p}
      bg={bg ?? themeDefault(theme, 'surfaceBg', 'paper')}
      borderRadius={borderRadius ?? themeDefault(theme, 'surfaceRadius', 'sq')}
      {...mergeOverrides({ style, className })}
      {...rest}
    />
  )
}
