import { createShouldForwardProp, props } from './shouldForwardProp'
import { get } from '@soroush.tech/styled-system'
import type {
  BadgeAnchorOrigin,
  BadgeColor,
  BadgeOverlap,
  BadgeOwnerState,
  BadgeOwnProps,
  BadgeVariant,
} from '../props/Badge'
import type { StyleTheme } from '../theme/themes'

// --- What it shows --------------------------------------------------------------

/** The look of a Badge, each prop resolved: the prop, the theme's default, then the built-in one. */
export interface ResolvedBadge {
  max: number
  variant: BadgeVariant
  color: BadgeColor
  anchorOrigin: BadgeAnchorOrigin
  overlap: BadgeOverlap
}

const DEFAULT_ANCHOR: BadgeAnchorOrigin = { vertical: 'top', horizontal: 'end' }

/** The props of a Badge, each the one given, else `theme.components.Badge.defaultProps`'s, else the built-in default. */
export const resolveBadge = (
  given: Pick<BadgeOwnProps, keyof BadgeOwnerState>,
  defaults: BadgeOwnerState
): ResolvedBadge => ({
  max: given.max ?? defaults.max ?? 99,
  variant: given.variant ?? defaults.variant ?? 'standard',
  color: given.color ?? defaults.color ?? 'error',
  anchorOrigin: given.anchorOrigin ?? defaults.anchorOrigin ?? DEFAULT_ANCHOR,
  overlap: given.overlap ?? defaults.overlap ?? 'rectangular',
})

const isEmpty = (content: unknown) => content === undefined || content === null || content === ''

/** Whether a badge is drawn: a dot always, a count unless it is empty, or zero without `shouldShowZero`; never when hidden. */
export const isBadgeShown = (
  content: unknown,
  { variant, isHidden = false, shouldShowZero = false }: BadgeOwnProps
): boolean =>
  !isHidden && (variant === 'dot' || !(isEmpty(content) || (content === 0 && !shouldShowZero)))

/** What a badge shows: a count past `max` as `max+`, anything else as it is. */
export const badgeShown = <Content>(content: Content, max: number): Content | string =>
  typeof content === 'number' && content > max ? `${max}+` : content

// --- The styles -----------------------------------------------------------------

export const badgeShouldForwardProp = createShouldForwardProp([...props])

/** The root: a box the size of what it sits over, which the badge is placed against. */
export const badgeRootStyles = {
  position: 'relative',
  display: 'inline-flex',
  verticalAlign: 'middle',
  flexShrink: 0,
} as const

export const badgeMarkShouldForwardProp = createShouldForwardProp([
  'variant',
  'color',
  'anchorOrigin',
  'overlap',
])

/** What the styles of the badge read. */
export interface BadgeMarkStyleProps {
  variant: BadgeVariant
  color: BadgeColor
  anchorOrigin: BadgeAnchorOrigin
  overlap: BadgeOverlap
  theme: StyleTheme
}

/** How far into the corner it sits: a circle's corner is its curve, so it is pulled in less. */
export const badgeOffset = (overlap: BadgeOverlap) => (overlap === 'circular' ? '14%' : '0')

/**
 * The badge, but its `transform`, which has a side (`badgeMarkTranslate`): pulled halfway over its
 * corner, on the logical side of `anchorOrigin.horizontal`.
 */
export const badgeMarkStyles = ({
  theme,
  variant,
  color,
  anchorOrigin,
  overlap,
}: BadgeMarkStyleProps) => {
  const palette = get(theme, `palette.${color}`)
  const { vertical, horizontal } = anchorOrigin
  const offset = badgeOffset(overlap)
  return {
    position: 'absolute',
    boxSizing: 'border-box',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
    fontFamily: get(theme, 'fonts.body'),
    fontSize: theme.fontSizes[0],
    fontWeight: get(theme, 'fontWeights.medium'),
    lineHeight: 1,
    whiteSpace: 'nowrap',
    backgroundColor: palette.main,
    color: palette.contrastText,
    borderRadius: '9999px',
    ...(variant === 'dot'
      ? { width: 8, height: 8, minWidth: 8, padding: 0 }
      : { minWidth: 20, height: 20, padding: `0 ${theme.space[1]}` }),
    [vertical]: offset,
    insetInlineEnd: horizontal === 'end' ? offset : 'auto',
    insetInlineStart: horizontal === 'start' ? offset : 'auto',
  } as const
}

/**
 * The `transform` of the badge in each direction, for the engine's `dir()`: a transform's x is not
 * logical, so right to left the badge is pulled over the other way.
 */
export const badgeMarkTranslate = ({ anchorOrigin }: Pick<BadgeMarkStyleProps, 'anchorOrigin'>) => {
  const y = anchorOrigin.vertical === 'top' ? '-50%' : '50%'
  const isEnd = anchorOrigin.horizontal === 'end'
  return {
    ltr: `translate(${isEnd ? '50%' : '-50%'}, ${y})`,
    rtl: `translate(${isEnd ? '-50%' : '50%'}, ${y})`,
  }
}

/** The label: heard by a screen reader, not seen. */
export const badgeLabelStyles = {
  position: 'absolute',
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  border: 0,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const
