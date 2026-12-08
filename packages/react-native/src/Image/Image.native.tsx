import { useState, type ComponentType } from 'react'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '../../../react/src/style/styled'
import {
  imageShouldForwardProp,
  imageSources,
  imageSystemProps,
  nextImagePhase,
  type ImagePhase,
} from '@gild-ui/shared/styles/Image'
import type { ImageProps } from '../../../react/src/Image/Image.types'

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
  const [prevSrc, setPrevSrc] = useState(src)
  const [prevSrcSet, setPrevSrcSet] = useState(srcSet)
  const [prevFallback, setPrevFallback] = useState(fallback)
  const [phase, setPhase] = useState<ImagePhase>('initial')

  if (prevSrc !== src || prevSrcSet !== srcSet || prevFallback !== fallback) {
    setPrevSrc(src)
    setPrevSrcSet(srcSet)
    setPrevFallback(fallback)
    setPhase('initial')
  }

  const handleError = () => {
    // Every source failed already: nothing is left to try.
    if (phase === 'failed') return
    const next = nextImagePhase(phase, { src, srcSet, fallback })
    setPhase(next)
    if (next === 'failed') onError?.()
  }

  const sources = imageSources(phase, { src, srcSet, fallback })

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
