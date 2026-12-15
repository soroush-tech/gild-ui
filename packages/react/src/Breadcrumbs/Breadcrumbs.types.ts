import type { ElementType, ReactNode } from 'react'
import type { SlotProps } from '#overrides'
import type {
  BreadcrumbsOwnerState as SharedOwnerState,
  BreadcrumbsOwnProps,
  BreadcrumbsSlot,
  BreadcrumbsThemeConfig as SharedThemeConfig,
} from '@gild-ui/shared/props/Breadcrumbs'
import type { TypographyProps } from '../Typography/Typography.types'

export type { BreadcrumbsSlot } from '@gild-ui/shared/props/Breadcrumbs'

/** The defaults a theme may set for every `Breadcrumbs`: its `separator` is a React node. */
export type BreadcrumbsOwnerState = SharedOwnerState<ReactNode>

/** What `theme.components.Breadcrumbs` takes. */
export type BreadcrumbsThemeConfig = SharedThemeConfig<ReactNode>

export interface BreadcrumbsProps
  extends Omit<TypographyProps, 'children' | 'variant'>, BreadcrumbsOwnProps {
  /** The crumbs - the app's `Link`s, and the current page as `Typography` or a `Link` with `aria-current="page"`. */
  children?: ReactNode
  /** Between two crumbs. Default: `'/'`. */
  separator?: ReactNode
  /** An icon of your own in the button, in place of `more_horiz`. */
  slots?: { collapsedIcon?: ElementType }
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. `root` is merged before `style` and `className`. */
  slotProps?: SlotProps<BreadcrumbsSlot>
  'data-testid'?: string
}
