import type { ComponentConfig, Theme } from '../theme/themes'
import type { FlexOwnProps } from './Flex'

export type AvatarVariant = 'circular' | 'rounded' | 'square'
export type AvatarSize = keyof Theme['avatar']
export type AvatarRingColor = keyof Theme['border']
export type AvatarRingWidth = keyof Theme['borderWidths']

/** The props of Flex an Avatar does not take: its padding, and `size`, which is its own. */
export type AvatarOmittedProps = 'p' | 'pt' | 'pr' | 'pb' | 'pl' | 'px' | 'py' | 'size'

/**
 * Avatar's own props: Flex's but the padding, its image and its look. Each platform adds its element's
 * attributes, the content shown when no image loads, `style` and `slotProps`.
 */
export interface AvatarOwnProps extends Omit<FlexOwnProps, AvatarOmittedProps> {
  src?: string
  srcSet?: string
  alt?: string
  /** Fallback image URL shown when src/srcSet fail. Children are shown when all sources fail. */
  fallback?: string
  /** Shape of the avatar. Default: 'circular'. */
  variant?: AvatarVariant
  /** Preset size - resolves against theme.avatar. Default: 'md', overridable via `theme.defaults.size`. */
  size?: AvatarSize
  /** Adds a CSS outline ring around the avatar. */
  ring?: boolean
  /** Ring color - resolves against theme.border. */
  ringColor?: AvatarRingColor
  /** Ring width - resolves against theme.borderWidths. */
  ringWidth?: AvatarRingWidth
}

/** The resolved props Avatar's styled elements receive - what `ownerState` exposes. */
export type AvatarOwnerState = Record<string, unknown>

/** The slots of Avatar a theme can style with `styleOverrides`. */
export type AvatarSlot = 'root' | 'img'

/** What `theme.components.Avatar` takes. */
export type AvatarThemeConfig = ComponentConfig<AvatarOwnerState, AvatarSlot>
