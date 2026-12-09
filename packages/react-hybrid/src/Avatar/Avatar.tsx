'use client'

import { useState, type ComponentType } from 'react'
import { resolveAvatar } from '@gild-ui/shared/logic/Avatar'
import { haveSourcesChanged } from '@gild-ui/shared/logic/sources'
import {
  avatarImage,
  avatarShouldForwardProp,
  avatarStepAfterError,
  type AvatarStep,
} from '@gild-ui/shared/styles/Avatar'
import { BaseImage } from '../base/Image'
import { useTheme } from '../engine/styleEngine'
import { Flex } from '../Flex'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { avatarImgStyles, avatarStyles } from './Avatar.styles'
import type { AvatarProps } from '../../../react/src/Avatar/Avatar.types'

type Props = Record<string, unknown>

// One element with Flex's style props, read after the avatar's own styles; its own `size` (`sm`, `md`,
// ...) is not the `size` of the style props.
const AvatarRoot = styled(Flex, {
  name: 'Avatar',
  label: 'avatar',
  shouldForwardProp: avatarShouldForwardProp,
  ownProps: ['size'],
})(...avatarStyles) as unknown as ComponentType<Props>

const AvatarImg = styled(BaseImage, { name: 'Avatar', slot: 'img', label: 'AvatarImg' })(
  avatarImgStyles
) as unknown as ComponentType<Props>

/**
 * A person's picture: its image, a `fallback` image when it fails, and its content (initials, an icon)
 * when every image fails or none is given, clipped to its shape. Its props are `@gild-ui/react`'s.
 */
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
      // Left out without a ring, not undefined: on a phone an undefined style is a value.
      {...(ring && { ringColor, ringWidth })}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...rest}
    >
      {image ? (
        <AvatarImg
          {...mergeOverrides(slotProps?.img)}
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
