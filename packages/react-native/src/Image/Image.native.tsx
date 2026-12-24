import { useState, type ComponentType } from 'react'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import {
  imageShouldForwardProp,
  imageSources,
  imageSystemProps,
  type ImagePhase,
} from '@gild-ui/shared/styles/Image'
import { haveSourcesChanged } from '@gild-ui/shared/logic/sources'
import { imageErrorHandler } from '@gild-ui/shared/logic/Image'
import type { ImageProps } from '@gild-ui/react-core/Image/Image.types'

// The phone's Image, over the same props as the web's: the platform `Image` (the base element of
// `img`), given its source as `source` and its candidates as `srcSet`, which it reads as the web's.
// It tries the same sources in the same order: the candidates, the source alone, the fallback.

const ImageRoot = styled('img', {
  name: 'Image',
  label: 'image',
  shouldForwardProp: imageShouldForwardProp,
  systemProps: imageSystemProps,
})() as ComponentType<Record<string, unknown>>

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
      source={sources.src === undefined ? undefined : { uri: sources.src }}
      srcSet={sources.srcSet}
      alt={alt}
      onError={handleError}
      {...rest}
      {...mergeOverrides({ style, className })}
    />
  )
}
