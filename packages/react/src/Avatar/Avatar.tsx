'use client'

import { useState } from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import {
  avatarImage,
  avatarImgStyles,
  avatarShouldForwardProp,
  avatarStepAfterError,
  avatarStyles,
  type AvatarStep,
} from '@gild-ui/shared/styles/Avatar'
import { resolveAvatar } from '@gild-ui/shared/logic/Avatar'
import { haveSourcesChanged } from '@gild-ui/shared/logic/sources'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { Flex } from '@gild-ui/react-core/Flex'
import type { AvatarProps } from '@gild-ui/react-core/Avatar/Avatar.types'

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
  const { variant, size, ringColor, ringWidth } = resolveAvatar(theme, {
    variant: variantProp,
    size: sizeProp,
    ringColor: ringColorProp,
    ringWidth: ringWidthProp,
  })
  const sources = { src, srcSet, fallback }
  const [prevSources, setPrevSources] = useState(sources)
  const [step, setStep] = useState<AvatarStep>('primary')

  // New sources start over from the primary one.
  if (haveSourcesChanged(prevSources, sources)) {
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
