import { styled } from '@umber-style/react'
import type { Base, BaseImageProps, ImageFit } from './types'

/** An image: an `img` on the web, filling its box as `fit` says. */
export const BaseImage = styled('img', { label: 'Image' })(({ fit }: { fit?: ImageFit }) =>
  fit === undefined ? null : { objectFit: fit }
) as Base<BaseImageProps>
