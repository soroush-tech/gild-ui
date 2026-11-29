import { type CSSProperties, type ElementType, type HTMLAttributes } from 'react'
import { useTheme } from '../styleEngine'
import type {
  SpaceProps,
  LayoutProps,
  TypographyProps as SystemTypographyProps,
  FlexboxProps,
  BorderProps,
  PositionProps,
} from '@soroush.tech/styled-system'
import { styled } from '../style/styled'
import { mergeOverrides, type SlotProps, type StyleOverride } from '../style/overrides'
import { type Theme } from '../theme/themes'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import {
  flexbox,
  border,
  position,
  system,
  space,
  layout,
  typography,
} from '@soroush.tech/styled-system'
import type { TypographyVariant } from '@gild-ui/core/theme'
import type { TypographySlot } from './Typography.types'

export type { TypographyVariant }

export type TypographyAlign = 'left' | 'right' | 'center' | 'justify' | 'inherit'

/** Valid values for the color prop - derived from theme.text keys. */
export type TextColorToken = keyof Theme['text']

/** Valid values for the bg prop - derived from theme.background keys. */
export type BackgroundToken = keyof Theme['background']

export interface TypographyProps
  extends
    Omit<HTMLAttributes<HTMLElement>, 'color' | 'style'>,
    SpaceProps<Theme>,
    LayoutProps<Theme>,
    SystemTypographyProps<Theme>,
    FlexboxProps<Theme>,
    BorderProps<Theme>,
    PositionProps<Theme> {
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

const shouldForwardProp = createShouldForwardProp([
  ...props,
  'noWrap',
  'gutterBottom',
  'align',
  'textTransform',
])

// color → theme.text  /  bg → theme.background  /  opacity → raw  /  textTransform → raw
const colorSystem = system({
  color: { property: 'color', scale: 'text' },
  bg: { property: 'backgroundColor', scale: 'background' },
  opacity: { property: 'opacity' },
  textTransform: { property: 'textTransform' },
})

const typographyVariants = ({ variant = 'body1', theme }: TypographyProps & { theme: Theme }) => {
  const { fontSize, fontWeight, letterSpacing, textTransform } = theme.typography[variant]
  return {
    ...(fontSize !== undefined && { fontSize: theme.fontSizes[fontSize] }),
    ...(fontWeight && { fontWeight: theme.fontWeights[fontWeight as keyof Theme['fontWeights']] }),
    ...(letterSpacing && {
      letterSpacing: theme.letterSpacings[letterSpacing as keyof Theme['letterSpacings']],
    }),
    ...(textTransform && { textTransform }),
  }
}

const TypographyBase = styled('p', {
  name: 'Typography',
  label: 'Typography',
  shouldForwardProp,
  systemProps: [space, layout, colorSystem, typography, flexbox, border, position],
})<TypographyProps>(
  typographyVariants,
  ({ align }: TypographyProps) => (align ? { textAlign: align } : {}),
  ({ gutterBottom }: TypographyProps) => (gutterBottom ? { marginBottom: '0.5em' } : {}),
  ({ noWrap }: TypographyProps) =>
    noWrap ? { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } : {}
)

export function Typography({
  variant = 'body1',
  as,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<TypographyProps>) {
  const theme = useTheme()
  // The theme holds a tag name; `as` takes any element type.
  const element = as ?? (theme.typography[variant].element as ElementType)
  return (
    <TypographyBase
      as={element}
      variant={variant}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...rest}
    />
  )
}
