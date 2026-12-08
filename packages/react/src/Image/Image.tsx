'use client'

import { useState, type ComponentType } from 'react'
import { styled } from '../style/styled'
import {
  imageShouldForwardProp,
  imageSources,
  imageSystemProps,
  nextImagePhase,
  type ImagePhase,
} from '@gild-ui/shared/styles/Image'
import type { ImageProps } from './Image.types'

const StyledImg = styled('img', {
  name: 'Image',
  label: 'image',
  shouldForwardProp: imageShouldForwardProp,
  systemProps: imageSystemProps,
})() as ComponentType<Omit<ImageProps, 'onError'> & { onError?: () => void }>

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
    <StyledImg
      src={sources.src}
      srcSet={sources.srcSet}
      alt={alt}
      onError={handleError}
      style={style}
      className={className}
      {...rest}
    />
  )
}
