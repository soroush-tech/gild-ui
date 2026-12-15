import { createShouldForwardProp, props } from './shouldForwardProp'
import { space } from '@soroush.tech/styled-system'
import type { PaginationRangeProps } from '../props/Pagination'
import type { PaginationItemType } from '../props/PaginationItem'

/** The nav and the list take the style props as their styles, never as attributes. */
export const paginationShouldForwardProp = createShouldForwardProp([...props])

/** The style props of the root, after the theme's overrides. */
export const paginationSystemProps = [space]

/** The list: the items in a row that wraps, with no marks or room of its own. */
export const paginationListStyles = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '0.25rem',
  listStyle: 'none',
  margin: 0,
  padding: 0,
} as const

/** One item of the range: what it is, the page it goes to (`null` for an ellipsis) and its state. */
export interface PaginationRangeItem {
  type: PaginationItemType
  page: number | null
  isSelected: boolean
  isDisabled: boolean
}

/** What the range is made from: the props of the range, with the current page resolved. */
export type PaginationRangeOptions = Omit<PaginationRangeProps, 'page' | 'defaultPage'> & {
  page: number
}

const range = (start: number, end: number) =>
  Array.from({ length: end - start + 1 }, (_, i) => start + i)

type NavType = 'first' | 'previous' | 'next' | 'last'

/**
 * The items of a pagination, in order: the first and previous controls, the pages at the start, an
 * ellipsis or the page it stands for, the pages around the current one, the same at the end, and the
 * next and last controls. A control is disabled on the page it cannot move from.
 */
export function paginationRange({
  count,
  page,
  siblingCount = 1,
  boundaryCount = 1,
  disabled = false,
  shouldShowFirstButton = false,
  shouldShowLastButton = false,
  shouldHidePrevButton = false,
  shouldHideNextButton = false,
}: PaginationRangeOptions): PaginationRangeItem[] {
  const startPages = range(1, Math.min(boundaryCount, count))
  const endPages = range(Math.max(count - boundaryCount + 1, boundaryCount + 1), count)

  const siblingsStart = Math.max(
    Math.min(page - siblingCount, count - boundaryCount - siblingCount * 2 - 1),
    boundaryCount + 2
  )
  const siblingsEnd = Math.min(
    Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2),
    endPages.length > 0 ? endPages[0] - 2 : count - 1
  )

  // Pages are numbers here; the strings are the controls and the ellipses.
  type Entry = Exclude<PaginationItemType, 'page'> | number
  const startEllipsisFallback: Entry[] =
    boundaryCount + 1 < count - boundaryCount ? [boundaryCount + 1] : []
  const endEllipsisFallback: Entry[] =
    count - boundaryCount > boundaryCount ? [count - boundaryCount] : []
  const entries: Entry[] = [
    ...(shouldShowFirstButton ? (['first'] as const) : []),
    ...(shouldHidePrevButton ? [] : (['previous'] as const)),
    ...startPages,
    ...(siblingsStart > boundaryCount + 2 ? (['start-ellipsis'] as const) : startEllipsisFallback),
    ...range(siblingsStart, siblingsEnd),
    ...(siblingsEnd < count - boundaryCount - 1
      ? (['end-ellipsis'] as const)
      : endEllipsisFallback),
    ...endPages,
    ...(shouldHideNextButton ? [] : (['next'] as const)),
    ...(shouldShowLastButton ? (['last'] as const) : []),
  ]

  const targets: Record<NavType, number> = {
    first: 1,
    previous: page - 1,
    next: page + 1,
    last: count,
  }

  return entries.map((entry): PaginationRangeItem => {
    if (typeof entry === 'number') {
      return { type: 'page', page: entry, isSelected: entry === page, isDisabled: disabled }
    }
    if (entry === 'start-ellipsis' || entry === 'end-ellipsis') {
      return { type: entry, page: null, isSelected: false, isDisabled: true }
    }
    const isBackward = entry === 'first' || entry === 'previous'
    return {
      type: entry,
      page: targets[entry],
      isSelected: false,
      isDisabled: disabled || (isBackward ? page <= 1 : page >= count),
    }
  })
}

/** Whether an item of this type is an ellipsis, which no one presses. */
export const isPaginationEllipsis = (
  type: PaginationItemType
): type is 'start-ellipsis' | 'end-ellipsis' => type === 'start-ellipsis' || type === 'end-ellipsis'

/** The accessible name of an item when the app gives none: "Go to page 3", "page 2", "Go to next page". */
export const defaultPaginationItemAriaLabel = (
  type: PaginationItemType,
  page: number | null,
  isSelected: boolean
) => {
  if (type === 'page') return isSelected ? `page ${page}` : `Go to page ${page}`
  return `Go to ${type} page`
}

/** The landmark's name when the app gives none. */
export const PAGINATION_ARIA_LABEL = 'pagination navigation'
