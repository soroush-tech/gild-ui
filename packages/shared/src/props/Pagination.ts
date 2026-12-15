import type { SpaceProps } from '@soroush.tech/styled-system'
import type { ComponentConfig } from '../theme/themes'
import type {
  PaginationItemColor,
  PaginationItemShape,
  PaginationItemSize,
  PaginationItemType,
  PaginationItemVariant,
} from './PaginationItem'

export type PaginationColor = PaginationItemColor
export type PaginationVariant = PaginationItemVariant
export type PaginationShape = PaginationItemShape
export type PaginationSize = PaginationItemSize

/** What the range of a pagination is made from: the pages, the current one and what is shown. */
export interface PaginationRangeProps {
  /** Total number of pages. */
  count: number
  /** Controlled current page (1-based). */
  page?: number
  /** Uncontrolled initial page. Default: `1`. */
  defaultPage?: number
  /** Pages always visible either side of the current page. Default: `1`. */
  siblingCount?: number
  /** Pages always visible at the start and end. Default: `1`. */
  boundaryCount?: number
  /** Disables every item. Default: `false`. */
  disabled?: boolean
  shouldShowFirstButton?: boolean
  shouldShowLastButton?: boolean
  shouldHidePrevButton?: boolean
  shouldHideNextButton?: boolean
}

/**
 * Pagination's own props. Each platform adds the attributes of its element, `style`, `slotProps` and
 * how a page is chosen (`onChange` of React, the `change` emit and `v-model` of Vue).
 */
export interface PaginationOwnProps extends PaginationRangeProps, SpaceProps {
  /** Selected-item color - resolves against `theme.palette`. Default: 'primary', overridable via `theme.defaults.color`. */
  color?: PaginationColor
  /** Item style - `text` or `outlined`. Default: `'text'`. */
  variant?: PaginationVariant
  /** Item corner shape. Default: `'circular'`. */
  shape?: PaginationShape
  /** Item density - resolves against `theme.sizes`. Default: 'md', overridable via `theme.defaults.size`. */
  size?: PaginationSize
  /** Accessible name per item - important for screen readers. A sensible default is provided. */
  getItemAriaLabel?: (type: PaginationItemType, page: number | null, isSelected: boolean) => string
}

/** The resolved props Pagination's styled elements receive - what `ownerState` exposes. */
export type PaginationOwnerState = Record<string, unknown>

/** The slots of Pagination a theme can style with `styleOverrides`. */
export type PaginationSlot = 'root' | 'list'

/** What `theme.components.Pagination` takes. */
export type PaginationThemeConfig = ComponentConfig<PaginationOwnerState, PaginationSlot>
