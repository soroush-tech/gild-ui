import type { AvatarVariant } from '@gild-ui/shared/props/Avatar'
import { avatarBaseStyles, avatarStyles as sharedAvatarStyles } from '@gild-ui/shared/styles/Avatar'
import type { SharedStyleFunction, SharedStyleObject, StyleTheme } from '../engine/styleEngine'
import { systemParsers } from '../style/systemProps'

// The size (`theme.avatar`, as width and height) and the ring's colour and width (`theme.border`,
// `theme.borderWidths`) are the shared style props of Avatar.
const [, avatarSize, , , avatarRingColors] = sharedAvatarStyles
const [sizeStyle, ringColorStyle] = systemParsers([avatarSize, avatarRingColors])

/** What the styles of the root read. */
export interface AvatarStyleProps {
  variant?: AvatarVariant
  ring?: boolean
}

type AvatarStyle = SharedStyleFunction<StyleTheme, AvatarStyleProps>

// circular: half the box on the web, a radius no avatar reaches on a phone  /  rounded: the theme's `md`
// /  square: none.
const shapeStyle: AvatarStyle = ({ variant, theme }) => {
  if (variant === 'circular')
    return { web: { borderRadius: '50%' }, native: { borderRadius: 9999 } }
  return { borderRadius: variant === 'rounded' ? theme.radii.md : 0 }
}

/** The ring: an outline, 2 away from the avatar. */
const ringStyle: AvatarStyle = ({ ring }) =>
  ring ? { outlineStyle: 'solid', outlineOffset: 2 } : null

/** The styles of the root, in the order they are written: its box, its size, its shape and its ring. */
export const avatarStyles = [
  avatarBaseStyles,
  sizeStyle,
  shapeStyle,
  ringStyle,
  ringColorStyle,
] as const

/** The image fills the avatar. */
export const avatarImgStyles: SharedStyleObject = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  web: { display: 'block' },
}
