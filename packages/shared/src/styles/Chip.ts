import { alpha } from '@umber-style/core'
import { createShouldForwardProp, props } from './shouldForwardProp'
import { get } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { getShapeRadius } from '@gild-ui/core/utils'
import type {
  ChipColor,
  ChipOwnerState,
  ChipOwnProps,
  ChipShape,
  ChipSize,
  ChipVariant,
} from '../props/Chip'
import type { StyleTheme, Theme } from '../theme/themes'

/** The look of a Chip, each prop resolved: the prop, the theme's default, then the built-in one. */
export interface ResolvedChip {
  variant: ChipVariant
  color: ChipColor
  size: ChipSize
  shape: ChipShape
  borderRadius: keyof Theme['radii'] | undefined
  deleteLabel: string | undefined
}

/** The props of a Chip, each the one given, else `theme.components.Chip.defaultProps`'s, else the built-in default. */
export const resolveChip = (
  given: Pick<ChipOwnProps, keyof ChipOwnerState>,
  defaults: ChipOwnerState
): ResolvedChip => ({
  variant: given.variant ?? defaults.variant ?? 'contained',
  color: given.color ?? defaults.color ?? 'default',
  size: given.size ?? defaults.size ?? 'md',
  shape: given.shape ?? defaults.shape ?? 'pill',
  borderRadius: given.borderRadius ?? defaults.borderRadius,
  deleteLabel: given.deleteLabel ?? defaults.deleteLabel,
})

/** The keys a chip deletes on, from its body. */
export const isChipDeleteKey = (key: string) => key === 'Backspace' || key === 'Delete'

export const chipShouldForwardProp = createShouldForwardProp([
  ...props,
  'variant',
  'color',
  'size',
  'shape',
  'borderRadius',
  'isDisabled',
])

export const chipBodyShouldForwardProp = createShouldForwardProp(['isClickable'])

/** What the styles of the root read. */
export interface ChipStyleProps {
  theme: StyleTheme
  variant: ChipVariant
  color: ChipColor
  size: ChipSize
  shape: ChipShape
  borderRadius?: keyof Theme['radii']
  isDisabled: boolean
}

/** The line of an outlined chip. A text chip keeps the box with a line it does not draw, so the two are one size. */
export const chipLine = (theme: StyleTheme, variant: ChipVariant, color: ChipColor) => {
  if (variant === 'text') return 'transparent'
  return color === 'default' ? get(theme, 'border.default') : get(theme, `palette.${color}.main`)
}

/** The text of a chip that is not filled: its color's `main`, or the theme's text with no color. */
export const chipAccent = (theme: StyleTheme, color: ChipColor) =>
  color === 'default' ? get(theme, 'text.initial') : get(theme, `palette.${color}.main`)

/** The radius of a chip: a pill takes the height as its ends' radius, whatever the label. */
export const chipRadius = (
  theme: StyleTheme,
  shape: ChipShape,
  borderRadius?: keyof Theme['radii']
) => getShapeRadius(shape, theme.radii[borderRadius ?? themeDefault(theme, 'borderRadius', 'md')])

/** The root: a row of the body and the delete control, in the chip's colors. */
export const chipRootStyles = ({
  theme,
  variant,
  color,
  size,
  shape,
  borderRadius,
  isDisabled,
}: ChipStyleProps) => {
  const { paddingTop, paddingBottom, paddingLeft, paddingRight, fontSize } = theme.sizes[size]
  const isContained = variant === 'contained'
  const palette = get(theme, `palette.${color}`)
  return {
    display: 'inline-flex',
    alignItems: 'center',
    boxSizing: 'border-box',
    maxWidth: '100%',
    borderRadius: chipRadius(theme, shape, borderRadius),
    fontSize: theme.fontSizes[fontSize],
    lineHeight: get(theme, 'lineHeights.base'),
    fontFamily: get(theme, 'fonts.body'),
    paddingTop: theme.space[paddingTop],
    paddingBottom: theme.space[paddingBottom],
    paddingLeft: theme.space[paddingLeft],
    paddingRight: theme.space[paddingRight],
    gap: theme.space[1],
    // Every variant has the same thin border - a filled chip's is its fill - so a chip that turns
    // filled when selected keeps its size.
    ...(isContained
      ? {
          backgroundColor: palette.main,
          color: palette.contrastText,
          border: `${theme.borderWidths.thin} solid ${palette.main}`,
        }
      : {
          backgroundColor: 'transparent',
          color: chipAccent(theme, color),
          border: `${theme.borderWidths.thin} solid ${chipLine(theme, variant, color)}`,
        }),
    ...(isDisabled && { opacity: 0.5, pointerEvents: 'none' as const }),
  } as const
}

/** The body: what is pressed, a button of no look of its own when the chip is clickable. */
export const chipBodyStyles = ({
  theme,
  isClickable,
}: {
  theme: StyleTheme
  isClickable: boolean
}) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: theme.space[1],
  minWidth: 0,
  margin: 0,
  padding: 0,
  border: 0,
  background: 'none',
  color: 'inherit',
  font: 'inherit',
  borderRadius: 'inherit',
  '&:focus-visible': {
    outline: `${theme.borderWidths.base} solid ${get(theme, 'palette.primary.main')}`,
    outlineOffset: theme.borderWidths.thin,
  },
  ...(isClickable && { cursor: 'pointer' }),
})

/** The label: one line, cut with an ellipsis. */
export const chipLabelStyles = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
} as const

/** The icon before the label. */
export const chipIconStyles = { display: 'inline-flex', flexShrink: 0 } as const

/** The avatar before the label, drawn a little into the padding. */
export const chipAvatarStyles = {
  display: 'inline-flex',
  flexShrink: 0,
  marginInlineStart: '-0.25em',
} as const

/** The delete control: a round button of no look of its own, in the chip's text color. */
export const chipDeleteStyles = ({ theme }: { theme: StyleTheme }) => ({
  display: 'inline-flex',
  flexShrink: 0,
  alignItems: 'center',
  justifyContent: 'center',
  margin: 0,
  padding: 0,
  border: 0,
  borderRadius: '50%',
  background: 'none',
  color: 'inherit',
  opacity: 0.7,
  cursor: 'pointer',
  '&:hover': { opacity: 1, backgroundColor: alpha(get(theme, 'text.initial'), 0.12) },
  '&:focus-visible': {
    outline: `${theme.borderWidths.base} solid ${get(theme, 'palette.primary.main')}`,
  },
})
