import { flexStyles } from '@gild-ui/shared/styles/Flex'
import {
  appBarBaseStyles,
  appBarColor,
  appBarPadding,
  appBarShouldForwardProp,
  appBarZOrder,
} from '@gild-ui/shared/styles/AppBar'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { flexRootSystemProps, forwardsOwn } from '../platform/flexRoot'
import { styled } from '@gild-ui/react-core/style/styled'
import type { AppBarProps } from '@gild-ui/react-core/AppBar/AppBar.types'
import { nativeShadow } from '../Paper/elevation'

// The phone's AppBar, over the same props as the web's: a platform `View` across the width with the
// color, padding and stacking order of the web, its elevation drawn as the platform's shadow. A phone has
// no backdrop filter (`blur`), and no `fixed` or `sticky` position: a fixed bar is placed against its
// parent (`absolute`), and a sticky one stays where the flow puts it (`relative`). The text size of
// `size` belongs to the text inside it.

type AppBarStyleProps = AppBarProps & { theme: StyleTheme }

const nativePositions: Partial<Record<string, 'absolute' | 'relative'>> = {
  fixed: 'absolute',
  sticky: 'relative',
}

/** The position a phone draws: written after the style props, so it replaces the web-only ones. */
const nativePosition = ({ position }: AppBarStyleProps) => {
  const native = position === undefined ? undefined : nativePositions[position]
  return native === undefined ? {} : { position: native }
}

const AppBarRoot = styled('header', {
  name: 'AppBar',
  label: 'AppBar',
  shouldForwardProp: forwardsOwn(appBarShouldForwardProp),
  systemProps: [appBarColor, ...flexRootSystemProps, nativePosition],
})<AppBarProps>(
  flexStyles,
  appBarBaseStyles,
  appBarZOrder,
  ({ theme, elevation = 4 }: AppBarStyleProps) => nativeShadow(theme, elevation),
  appBarPadding
)

export function AppBar({ elevation = 4, style, className, ...rest }: Readonly<AppBarProps>) {
  return <AppBarRoot elevation={elevation} {...mergeOverrides({ style, className })} {...rest} />
}
