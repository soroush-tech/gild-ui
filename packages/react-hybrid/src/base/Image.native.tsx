import { Image } from 'react-native'
import type { Base, BaseImageProps } from './types'

/** An image: the platform's image. */
export const BaseImage = Image as unknown as Base<BaseImageProps>
