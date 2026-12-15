import type {
  SpaceProps,
  LayoutProps,
  TypographyProps as SystemTypographyProps,
  FlexboxProps,
  BorderProps,
  PositionProps,
} from '@soroush.tech/styled-system'
import type { TypographyVariant } from '@gild-ui/core/theme'
import type { ComponentConfig, Theme } from '../theme/themes'

export type { TypographyVariant }

export type TypographyAlign = 'left' | 'right' | 'center' | 'justify' | 'inherit'

/** Valid values for the color prop - derived from theme.text keys. */
export type TextColorToken = keyof Theme['text']

/** Valid values for the bg prop - derived from theme.background keys. */
export type BackgroundToken = keyof Theme['background']

/**
 * Typography's own props: the style props and the tokens it resolves. Each platform adds its element's
 * attributes, `style`, `as` and `textTransform`, typed by its own CSS properties.
 */
export interface TypographyOwnProps
  extends
    SpaceProps,
    LayoutProps,
    Omit<SystemTypographyProps, 'textTransform'>,
    FlexboxProps,
    BorderProps,
    PositionProps {
  /** Resolves against theme.text - inherit · initial · primary · secondary · error · success */
  color?: TextColorToken
  /** Resolves against theme.background */
  bg?: BackgroundToken
  opacity?: number
  variant?: TypographyVariant
  align?: TypographyAlign
  gutterBottom?: boolean
  noWrap?: boolean
  /** Machine-readable timestamp - forwarded when rendering as `<time>` (`as="time"`). */
  dateTime?: string
}

/** The resolved props Typography's styled elements receive - what `ownerState` exposes. */
export type TypographyOwnerState = Record<string, unknown>

/** The slots of Typography a theme can style with `styleOverrides`. */
export type TypographySlot = 'root'

/** What `theme.components.Typography` takes. */
export type TypographyThemeConfig = ComponentConfig<TypographyOwnerState, TypographySlot>
