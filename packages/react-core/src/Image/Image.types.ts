import type { CSSProperties, ImgHTMLAttributes } from 'react'
import type { StyleOverride } from '#overrides'
import type { ImageOwnProps } from '@gild-ui/shared/props/Image'

export type { ImageOwnerState, ImageSlot, ImageThemeConfig } from '@gild-ui/shared/props/Image'

export interface ImageProps
  extends
    Omit<
      ImgHTMLAttributes<HTMLImageElement>,
      keyof ImageOwnProps | 'height' | 'width' | 'color' | 'style'
    >,
    ImageOwnProps {
  objectFit?: CSSProperties['objectFit']
  objectPosition?: CSSProperties['objectPosition']
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
}
