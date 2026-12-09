import type {
  LayoutProps,
  SpaceProps,
  BackgroundProps,
  PositionProps,
} from '@soroush.tech/styled-system'
import type { ComponentConfig, Theme } from '../theme/themes'

/** Image's own props. Each platform adds the attributes of its element, `objectFit`, `objectPosition` and `style`. */
export interface ImageOwnProps extends LayoutProps, SpaceProps, BackgroundProps, PositionProps {
  /** Fallback image URL tried when src (or srcSet) fails to load. */
  fallback?: string
  /** Corner radius - resolves against `theme.radii`. */
  borderRadius?: keyof Theme['radii']
  /** Called once when all image sources are exhausted. */
  onError?: () => void
}

/** The resolved props Image's styled elements receive - what `ownerState` exposes. */
export type ImageOwnerState = Record<string, unknown>

/** The slots of Image a theme can style with `styleOverrides`. */
export type ImageSlot = 'root'

/** What `theme.components.Image` takes. */
export type ImageThemeConfig = ComponentConfig<ImageOwnerState, ImageSlot>
