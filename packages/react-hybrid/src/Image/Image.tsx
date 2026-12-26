'use client'

import { useState } from 'react'
import type {
  BackgroundProps,
  LayoutProps,
  PositionProps,
  SpaceProps,
} from '@soroush.tech/styled-system'
import { imageErrorHandler } from '@gild-ui/shared/logic/Image'
import { haveSourcesChanged } from '@gild-ui/shared/logic/sources'
import {
  imageShouldForwardProp,
  imageSources,
  imageSystemProps,
  type ImagePhase,
} from '@gild-ui/shared/styles/Image'
import { BaseImage } from '../base/Image'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import type { ImageProps } from '@gild-ui/react-core/Image/Image.types'

const ImageRoot = styled(BaseImage, {
  name: 'Image',
  label: 'image',
  shouldForwardProp: imageShouldForwardProp,
  systemProps: systemParsers(imageSystemProps),
})<LayoutProps & SpaceProps & BackgroundProps & PositionProps>()

/**
 * An image with a fallback: it tries the candidates of `srcSet`, then `src` alone, then `fallback`, and
 * calls `onError` once none loaded. An `img` on the web, the platform's image on a phone. Its props are
 * `@gild-ui/react`'s.
 */
export function Image({
  src,
  srcSet,
  fallback,
  alt,
  onError,
  style,
  className,
  ...rest
}: Readonly<ImageProps>) {
  const given = { src, srcSet, fallback }
  const [prevGiven, setPrevGiven] = useState(given)
  const [phase, setPhase] = useState<ImagePhase>('initial')

  // New sources start over from the first.
  if (haveSourcesChanged(prevGiven, given)) {
    setPrevGiven(given)
    setPhase('initial')
  }

  const handleError = imageErrorHandler(phase, given, setPhase, onError)
  const sources = imageSources(phase, given)

  return (
    <ImageRoot
      src={sources.src}
      srcSet={sources.srcSet}
      alt={alt}
      onError={handleError}
      {...rest}
      {...mergeOverrides({ style, className })}
    />
  )
}
