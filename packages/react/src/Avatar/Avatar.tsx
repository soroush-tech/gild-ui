'use client'

import { useState } from 'react'
import { styled } from '../style/styled'
import { mergeOverrides } from '#overrides'
import {
  avatarImage,
  avatarImgStyles,
  avatarShouldForwardProp,
  avatarStepAfterError,
  avatarStyles,
  type AvatarStep,
} from '@gild-ui/shared/styles/Avatar'
import { useTheme } from '../styleEngine'
import { Flex } from '../Flex'
import { themeDefault } from '@gild-ui/core/theme'
import type { AvatarProps } from './Avatar.types'

const AvatarRoot = styled(Flex, {
  name: 'Avatar',
  label: 'avatar',
  shouldForwardProp: avatarShouldForwardProp,
})<AvatarProps>(...avatarStyles)

// Plain img fills the container - no styled-system props needed.
const AvatarImg = styled('img', { name: 'Avatar', slot: 'img', label: 'AvatarImg' })(
  avatarImgStyles
)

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

  return (
    <AvatarRoot
      variant={variant}
      size={size}
      ring={ring}
      ringColor={ring ? ringColor : undefined}
      ringWidth={ring ? ringWidth : undefined}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...rest}
    >
      {image ? (
        <AvatarImg
          {...slotProps?.img}
          src={image.src}
          srcSet={image.srcSet}
          alt={alt}
          onError={() => setStep(avatarStepAfterError(sources, step))}
        />
      ) : (
        children
      )}
    </AvatarRoot>
  )
}
