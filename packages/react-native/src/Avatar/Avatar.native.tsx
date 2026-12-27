import { useState } from 'react'
import { flexStyles } from '@gild-ui/shared/styles/Flex'
import {
  avatarImage,
  avatarShouldForwardProp,
  avatarStepAfterError,
  avatarStyles,
  type AvatarStep,
} from '@gild-ui/shared/styles/Avatar'
import { resolveAvatar } from '@gild-ui/shared/logic/Avatar'
import { haveSourcesChanged } from '@gild-ui/shared/logic/sources'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import type { AvatarProps, AvatarVariant } from '@gild-ui/react-core/Avatar/Avatar.types'
import { mergeOverrides } from '../platform/overrides'
import { flexRootSystemProps, forwardsOwn } from '../platform/flexRoot'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'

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
  const sources = { src, srcSet, fallback }
  const [prevSources, setPrevSources] = useState(sources)
  const [step, setStep] = useState<AvatarStep>('primary')

  // New sources start over from the primary one.
  if (haveSourcesChanged(prevSources, sources)) {
    setPrevSources(sources)
    setStep('primary')
  }

  const theme = useTheme()
  const { variant, size, ringColor, ringWidth } = resolveAvatar(theme, {
    variant: variantProp,
    size: sizeProp,
    ringColor: ringColorProp,
    ringWidth: ringWidthProp,
  })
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
