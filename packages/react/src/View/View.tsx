import { type CSSProperties, type HTMLAttributes } from 'react'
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
import { styled } from '../style/styled'
import type { SlotProps, StyleOverride } from '../style/overrides'
import { withRootOverrides } from '../style/withRootOverrides'
import { type Theme } from '../theme/themes'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import {
  border,
  position,
  span,
  layoutFrame,
  system,
  space,
  layout,
  typography,
} from '@soroush.tech/styled-system'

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

// aspectRatio needs no manual wiring since @soroush.tech/styled-system 5.8.0 - it
// arrives through the `layout` parser and `LayoutProps`.
const shouldForwardProp = createShouldForwardProp([...props, 'cursor', 'order', 'layout'])

// bg → theme.background / borderColor → theme.border / opacity + cursor + order → raw
const colorSystem = system({
  bg: { property: 'backgroundColor', scale: 'background' },
  borderColor: { property: 'borderColor', scale: 'border' },
  opacity: { property: 'opacity' },
  cursor: { property: 'cursor' },
  order: { property: 'order' },
})

const ViewRoot = styled('div', {
  name: 'View',
  label: 'View',
  shouldForwardProp,
  // layoutFrame last: `layout` owns the inline padding and max width it writes. Grid and Flex
  // add the columns on top of this frame.
  systemProps: [space, layout, typography, border, colorSystem, position, span, layoutFrame],
})<ViewProps>()

export const View = withRootOverrides(ViewRoot)
