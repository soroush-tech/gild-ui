import { useState } from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import { flexStyles } from '@gild-ui/shared/styles/Flex'
import {
  avatarImage,
  avatarShouldForwardProp,
  avatarStepAfterError,
  avatarStyles,
  type AvatarStep,
} from '@gild-ui/shared/styles/Avatar'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import type { AvatarProps, AvatarVariant } from '../../../react/src/Avatar/Avatar.types'
import { mergeOverrides } from '../platform/overrides'
import { flexRootSystemProps, forwardsOwn } from '../platform/flexRoot'
import { styled } from '../../../react/src/style/styled'
import { useTheme } from '../../../react/src/styleEngine'

// The phone's Avatar, over the same props as the web's: a platform `View` that clips the platform
// `Image` to its shape, and its content when no image loads. A circle is drawn with a radius no avatar
// reaches; the ring is the platform's outline. Text given as the content (initials) is put in a `Text`,
// which a phone needs around any text.

const [avatarBase, avatarSize, , avatarRing, avatarRingColors] = avatarStyles

// circular → a radius no avatar reaches  /  rounded → theme.radii.md  /  square → 0
const nativeShape = ({ variant, theme }: { variant?: AvatarVariant; theme: StyleTheme }) => {
  if (variant === 'circular') return { borderRadius: 9999 }
  return { borderRadius: variant === 'rounded' ? theme.radii.md : 0 }
}

const AvatarRoot = styled('div', {
  name: 'Avatar',
  label: 'avatar',
  shouldForwardProp: forwardsOwn(avatarShouldForwardProp),
  systemProps: flexRootSystemProps,
})<AvatarProps>(flexStyles, avatarBase, avatarSize, nativeShape, avatarRing, avatarRingColors)

const AvatarImg = styled('img', { name: 'Avatar', slot: 'img', label: 'AvatarImg' })({
  width: '100%',
  height: '100%',
  objectFit: 'cover',
})

const AvatarText = styled('span', { label: 'AvatarText' })({})

export function Avatar({
  src,
  srcSet,
  alt,
  fallback,
  children,
  variant: variantProp,
  size: sizeProp,
  ring,
  ringColor: ringColorProp,
  ringWidth: ringWidthProp,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<AvatarProps>) {
  const theme = useTheme()
  const variant = variantProp ?? themeDefault(theme, 'avatarVariant', 'circular')
  const size = sizeProp ?? themeDefault(theme, 'avatarSize', 'md')
  const ringColor = ringColorProp ?? themeDefault(theme, 'borderColor', 'primary')
  const ringWidth = ringWidthProp ?? themeDefault(theme, 'borderWidth', 'thin')
  const sources = { src, srcSet, fallback }
  const [prevSources, setPrevSources] = useState(sources)
  const [step, setStep] = useState<AvatarStep>('primary')

  // New sources start over from the primary one.
  if (
    prevSources.src !== src ||
    prevSources.srcSet !== srcSet ||
    prevSources.fallback !== fallback
  ) {
    setPrevSources(sources)
    setStep('primary')
  }

  const image = avatarImage(sources, step)
  const isText = typeof children === 'string' || typeof children === 'number'

  return (
    <AvatarRoot
      variant={variant}
      size={size}
      ring={ring}
      // Left out without a ring, not undefined: on a phone an undefined style is a value.
      {...(ring && { ringColor, ringWidth })}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...rest}
    >
      {image && (
        <AvatarImg
          {...mergeOverrides(slotProps?.img)}
          src={image.src}
          srcSet={image.srcSet}
          alt={alt}
          onError={() => setStep(avatarStepAfterError(sources, step))}
        />
      )}
      {!image && (isText ? <AvatarText>{children}</AvatarText> : children)}
    </AvatarRoot>
  )
}
