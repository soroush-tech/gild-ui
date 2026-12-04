import type { CSSProperties, ElementType, HTMLAttributes } from 'react'
import type {
  SpaceProps,
  LayoutProps,
  TypographyProps as SystemTypographyProps,
  FlexboxProps,
  BorderProps,
  PositionProps,
} from '@soroush.tech/styled-system'
import type { TypographyVariant } from '@gild-ui/core/theme'
import type { SlotProps, StyleOverride } from '#overrides'
import type { ComponentConfig, Theme } from '../theme/themes'

export type { TypographyVariant }

export type TypographyAlign = 'left' | 'right' | 'center' | 'justify' | 'inherit'

/** Valid values for the color prop - derived from theme.text keys. */
export type TextColorToken = keyof Theme['text']

/** Valid values for the bg prop - derived from theme.background keys. */
export type BackgroundToken = keyof Theme['background']

export interface TypographyProps
  extends
    Omit<HTMLAttributes<HTMLElement>, 'color' | 'style'>,
    SpaceProps,
    LayoutProps,
    SystemTypographyProps,
    FlexboxProps,
    BorderProps,
    PositionProps {
  /** Resolves against theme.text - inherit · initial · primary · secondary · error · success */
  color?: TextColorToken
  /** Resolves against theme.background */
  bg?: BackgroundToken
  /** Overrides the CSS of the element: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<TypographySlot>
  opacity?: number
  textTransform?: CSSProperties['textTransform']
  variant?: TypographyVariant
  align?: TypographyAlign
  gutterBottom?: boolean
  noWrap?: boolean
  /** Machine-readable timestamp - forwarded when rendering as `<time>` (`as="time"`). */
  dateTime?: string
  as?: ElementType
}

/** The resolved props Typography's styled elements receive - what `ownerState` exposes. */
export type TypographyOwnerState = Record<string, unknown>

/** The slots of Typography a theme can style with `styleOverrides`. */
export type TypographySlot = 'root'

/** What `theme.components.Typography` takes. */
export type TypographyThemeConfig = ComponentConfig<TypographyOwnerState, TypographySlot>
