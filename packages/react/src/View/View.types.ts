import type { CSSProperties, HTMLAttributes } from 'react'
import type {
  SpaceProps,
  LayoutProps,
  TypographyProps as SystemTypographyProps,
  BorderProps,
  PositionProps,
  FlexboxProps,
  SpanProps,
  LayoutFrameProps,
} from '@soroush.tech/styled-system'
import type { SlotProps, StyleOverride } from '#overrides'
import type { ComponentConfig, Theme } from '../theme/themes'

/** Valid values for the color prop - derived from theme.text keys. */
export type ViewColorToken = keyof Theme['text']

/** Valid values for the bg prop - derived from theme.background keys. */
export type ViewBackgroundToken = keyof Theme['background']

/** Valid values for the borderColor prop - derived from theme.border keys. */
export type ViewBorderColorToken = keyof Theme['border']

/** Valid values for the borderWidth prop - derived from theme.borderWidths keys. */
export type ViewBorderWidthToken = keyof Theme['borderWidths']

/** Valid theme tokens for border-radius. Raw CSS pixel values (e.g. '6px', '9999px') are also accepted. */
type OrPixels<Token extends PropertyKey> = Token | `${number}px`
export type ViewBorderRadiusToken = OrPixels<keyof Theme['radii']>

export interface ViewProps
  extends
    Omit<HTMLAttributes<HTMLElement>, 'color' | 'style'>,
    SpaceProps,
    LayoutProps,
    SystemTypographyProps,
    Omit<BorderProps, 'borderColor' | 'borderWidth' | 'borderRadius'>,
    PositionProps,
    SpanProps,
    LayoutFrameProps {
  /** Overrides the CSS of the element: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
  /** Overrides for the slot a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<'root'>
  bg?: ViewBackgroundToken
  /** Resolves against theme.border - light · primary · dark */
  borderColor?: ViewBorderColorToken
  /** Resolves against theme.borderWidths - none · thin · base · thick */
  borderWidth?: ViewBorderWidthToken
  /** Theme tokens: sq · sm · md · lg. Also accepts raw CSS pixel values e.g. '6px', '9999px'. */
  borderRadius?: ViewBorderRadiusToken
  opacity?: number
  cursor?: CSSProperties['cursor']
  /** CSS order for flex/grid item placement. Accepts responsive arrays. */
  order?: FlexboxProps['order']
}

/** The resolved props View's styled elements receive - what `ownerState` exposes. */
export type ViewOwnerState = Record<string, unknown>

/** The slots of View a theme can style with `styleOverrides`. */
export type ViewSlot = 'root'

/** What `theme.components.View` takes. */
export type ViewThemeConfig = ComponentConfig<ViewOwnerState, ViewSlot>
