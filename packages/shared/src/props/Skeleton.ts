import type { SpaceProps, PaddingProps } from '@soroush.tech/styled-system'
import type { ComponentConfig, Theme } from '../theme/themes'

export type SkeletonVariant = 'text' | 'circular' | 'rectangular'
export type SkeletonAnimation = 'pulse' | 'wave' | false
export type SkeletonRadius = keyof Theme['radii']

/** Skeleton's own props. Each platform adds the attributes of its element, its content, `style` and `slotProps`. */
export interface SkeletonOwnProps extends Omit<SpaceProps, keyof PaddingProps> {
  /** Shape of the placeholder. Default: `'text'`. */
  variant?: SkeletonVariant
  /** Corner radius - resolves against `theme.radii` (sq · sm · md · lg). Overrides the variant default. */
  borderRadius?: SkeletonRadius
  /** Loading animation. `false` disables it. Default: `'pulse'`. */
  animation?: SkeletonAnimation
  /** Width. Number → px; string → raw CSS unit (e.g. `'10rem'`). Inferred from children when omitted. */
  width?: number | string
  /** Height. Number → px; string → raw CSS unit. */
  height?: number | string
}

/** The resolved props Skeleton's styled elements receive - what `ownerState` exposes. */
export type SkeletonOwnerState = Record<string, unknown>

/** The slots of Skeleton a theme can style with `styleOverrides`. */
export type SkeletonSlot = 'root' | 'content'

/** What `theme.components.Skeleton` takes. */
export type SkeletonThemeConfig = ComponentConfig<SkeletonOwnerState, SkeletonSlot>
