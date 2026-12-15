import type { ThemeText, TypographyVariant } from '@gild-ui/core/theme'
import type { ComponentConfig } from '../theme/themes'

/**
 * Breadcrumbs' own props: the trail's type and its collapse. Each platform adds Typography's props, the
 * crumbs, the separator, the icon of the button, `slotProps` and `data-testid`.
 */
export interface BreadcrumbsOwnProps {
  /** The trail's type - a `theme.typography` variant, given to its root `Typography`. Default: `'body1'`. */
  typography?: TypographyVariant
  /** Past this many crumbs the trail collapses, a button standing for the ones between. Default: `8`. */
  maxItems?: number
  /** Crumbs shown before the button when collapsed. Default: `1`. */
  itemsBeforeCollapse?: number
  /** Crumbs shown after the button when collapsed. Default: `1`. */
  itemsAfterCollapse?: number
  /** Names the button that shows the whole trail - no built-in text; a theme gives it through `defaultProps`. */
  expandLabel?: string
}

/**
 * The defaults a theme may set for every `Breadcrumbs` - its `expandLabel` gives a trail its language.
 * `Node` is the platform's content (`ReactNode`, Vue's `VNodeChild`), which no platform can name here:
 * each package's `.types.ts` gives it.
 */
export interface BreadcrumbsOwnerState<Node = unknown> {
  /** Between two crumbs: a node of the platform, or a string, which every platform draws. */
  separator?: Node
  maxItems?: number
  itemsBeforeCollapse?: number
  itemsAfterCollapse?: number
  expandLabel?: string
  color?: keyof ThemeText
}

/** The slots of Breadcrumbs a theme can style with `styleOverrides`. */
export type BreadcrumbsSlot = 'root' | 'list' | 'item' | 'separator' | 'collapsed' | 'collapsedIcon'

/** What `theme.components.Breadcrumbs` takes, `Node` the platform's content. */
export type BreadcrumbsThemeConfig<Node = unknown> = ComponentConfig<
  BreadcrumbsOwnerState<Node>,
  BreadcrumbsSlot
>
