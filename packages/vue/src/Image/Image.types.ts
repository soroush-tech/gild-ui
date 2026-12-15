import type { CSSProperties, ImgHTMLAttributes } from 'vue'
import type { ImageOwnProps } from '@gild-ui/shared/props/Image'
import type { StyleOverride } from '../overrides'

export type { ImageOwnerState, ImageSlot, ImageThemeConfig } from '@gild-ui/shared/props/Image'

/** The props of `Image`: its own props, and the attributes and listeners of the `img` in Vue's form. */
export type ImageProps = ImageOwnProps &
  Omit<ImgHTMLAttributes, keyof ImageOwnProps | 'height' | 'width' | 'color' | 'style'> & {
    /** The candidates of the image, as the `srcset` of an `img` (`src-set` in a template). */
    srcSet?: string
    objectFit?: CSSProperties['objectFit']
    objectPosition?: CSSProperties['objectPosition']
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
  }

/** The slots of the `Image` component: none. */
export type ImageSlots = Record<never, never>

/** What an `Image` emits: `error`, once, when every source failed to load (`onError` of the web). */
export type ImageEmits = {
  error: () => true
}
