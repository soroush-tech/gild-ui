import { themeDefault } from '@gild-ui/core/theme'
import { flexStyles } from '@gild-ui/shared/styles/Flex'
import { paperShouldForwardProp } from '@gild-ui/shared/styles/Paper'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { flexRootSystemProps, forwardsOwn } from '../platform/flexRoot'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import type { PaperProps } from '@gild-ui/react-core/Paper/Paper.types'
import { nativeShadow } from './elevation'

// The phone's Paper, over the same props as the web's: the same surface, with its elevation drawn as the
// platform's shadow instead of a `box-shadow`. A phone runs no `transition`. Its border (`borderColor`,
// `borderWidth`, `borderStyle`) is View's.

const PaperRoot = styled('div', {
  name: 'Paper',
  label: 'paper',
  shouldForwardProp: forwardsOwn(paperShouldForwardProp),
  systemProps: flexRootSystemProps,
})<PaperProps>(flexStyles, ({ theme, elevation = 1 }: PaperProps & { theme: StyleTheme }) =>
  nativeShadow(theme, elevation)
)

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
