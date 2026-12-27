'use client'

import { useState, type ComponentType } from 'react'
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

const StyledImg = styled('img', {
  name: 'Image',
  label: 'image',
  shouldForwardProp: imageShouldForwardProp,
  systemProps: imageSystemProps,
})() as ComponentType<Omit<ImageProps, 'onError'> & { onError?: () => void }>

export function Image({ src, srcSet, fallback, alt, onError, ...rest }: Readonly<ImageProps>) {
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
    <StyledImg
      src={sources.src}
      srcSet={sources.srcSet}
      alt={alt}
      onError={handleError}
      {...rest}
    />
  )
}
