import { styled } from '../style/styled'
import { mergeOverrides } from '#overrides'
import { paperShouldForwardProp, paperStyles } from '@gild-ui/shared/styles/Paper'
import { useTheme } from '../styleEngine'
import { Flex } from '../Flex'
import { themeDefault } from '@gild-ui/core/theme'
import type { PaperProps } from './Paper.types'

const PaperRoot = styled(Flex, {
  name: 'Paper',
  label: 'paper',
  shouldForwardProp: paperShouldForwardProp,
})<PaperProps>(paperStyles)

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
      // Merged, not passed as they are: `@gild-ui/react-native` shares this source, and its `#overrides`
      // types the record as an open one, which an element typed over the web engine takes.
      {...mergeOverrides({ style, className })}
      {...rest}
    />
  )
}
