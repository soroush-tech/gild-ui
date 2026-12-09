import { alpha } from '@umber-style/core'
import { get } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import type { ThemeText } from '@gild-ui/core/theme'
import type { BreadcrumbsOwnerState, BreadcrumbsOwnProps } from '../props/Breadcrumbs'
import type { StyleTheme } from '../theme/themes'

/** The collapse and the color of a trail, each resolved: the prop, the theme's default, then the built-in one. */
export interface ResolvedBreadcrumbs {
  maxItems: number
  itemsBeforeCollapse: number
  itemsAfterCollapse: number
  expandLabel: string | undefined
  color: keyof ThemeText
}

/** The props of a trail, each the one given, else `theme.components.Breadcrumbs.defaultProps`'s, else the built-in default. */
export const resolveBreadcrumbs = (
  given: Omit<BreadcrumbsOwnProps, 'typography'> & { color?: keyof ThemeText },
  defaults: Omit<BreadcrumbsOwnerState, 'separator'>
): ResolvedBreadcrumbs => ({
  maxItems: given.maxItems ?? defaults.maxItems ?? 8,
  itemsBeforeCollapse: given.itemsBeforeCollapse ?? defaults.itemsBeforeCollapse ?? 1,
  itemsAfterCollapse: given.itemsAfterCollapse ?? defaults.itemsAfterCollapse ?? 1,
  expandLabel: given.expandLabel ?? defaults.expandLabel,
  color: given.color ?? defaults.color ?? 'secondary',
})

/**
 * Whether a trail of `count` crumbs is collapsed: past `maxItems`, unless it was expanded, and only when
 * it hides something - before and after covering every crumb shows them all.
 */
export const isBreadcrumbsCollapsed = (
  count: number,
  { maxItems, itemsBeforeCollapse, itemsAfterCollapse }: ResolvedBreadcrumbs,
  isExpanded: boolean
) => !isExpanded && count > maxItems && itemsBeforeCollapse + itemsAfterCollapse < count

/** The list of crumbs: one row that wraps. */
export const breadcrumbsListStyles = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  padding: 0,
  margin: 0,
  listStyle: 'none',
} as const

// A crumb is one line of the trail: a paragraph's spacing (a body1 Typography is a `p`) would lift
// it off the others' line.
/** A crumb. */
export const breadcrumbsItemStyles = {
  display: 'flex',
  alignItems: 'center',
  '& > *': { marginBlock: 0 },
} as const

/**
 * Decoration between two crumbs. An icon separator points the way the trail reads, so it mirrors
 * right to left: `mirrored` is the transform of its icon, the engine's `dir()` of each platform.
 */
export const breadcrumbsSeparatorStyles =
  <Mirrored>(mirrored: Mirrored) =>
  ({ theme }: { theme: StyleTheme }) => ({
    display: 'flex',
    userSelect: 'none' as const,
    marginInline: theme.space[1],
    '& svg': { transform: mirrored },
  })

/** The button standing for the crumbs between: a small raised pill, apart from the links. */
export const breadcrumbsCollapsedStyles = ({ theme }: { theme: StyleTheme }) => {
  const main = get(theme, `palette.${themeDefault(theme, 'color', 'primary')}.main`)
  return {
    appearance: 'none' as const,
    display: 'flex',
    alignItems: 'center',
    marginInline: theme.space[0.5],
    padding: `0 ${theme.space[0.5]}`,
    border: 'none',
    borderRadius: theme.radii.sm,
    backgroundColor: get(theme, 'background.paper'),
    color: 'inherit',
    cursor: 'pointer',
    outline: 'none',
    '&:hover': { backgroundColor: alpha(main, 0.12) },
    '&:focus-visible': {
      outline: `${theme.borderWidths.base} solid ${main}`,
      outlineOffset: theme.borderWidths.thin,
    },
  }
}

/** The box of the button's icon. */
export const breadcrumbsCollapsedIconStyles = { display: 'inline-flex' } as const
