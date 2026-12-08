import { themeDefault } from '@gild-ui/core/theme'
import type { AvatarOwnProps } from '../props/Avatar'

/** The look an Avatar is given, each part its own prop or else the theme's default. */
export const resolveAvatar = (
  theme: Parameters<typeof themeDefault>[0],
  own: Pick<AvatarOwnProps, 'variant' | 'size' | 'ringColor' | 'ringWidth'>
) => ({
  variant: own.variant ?? themeDefault(theme, 'avatarVariant', 'circular'),
  size: own.size ?? themeDefault(theme, 'avatarSize', 'md'),
  ringColor: own.ringColor ?? themeDefault(theme, 'borderColor', 'primary'),
  ringWidth: own.ringWidth ?? themeDefault(theme, 'borderWidth', 'thin'),
})
