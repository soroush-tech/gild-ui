'use client'

import { useState } from 'react'
import { paginationRange, type PaginationRangeItem } from '@gild-ui/shared/styles/Pagination'
import type { PaginationRangeProps } from '@gild-ui/shared/props/Pagination'

export type { PaginationItemType } from '@gild-ui/shared/props/PaginationItem'

/** One renderable pagination item - `Pagination` maps these onto `PaginationItem`s. */
export interface UsePaginationItem extends PaginationRangeItem {
  onClick?: () => void
}

export interface UsePaginationProps extends PaginationRangeProps {
  /** Fired with the target page (1-based). */
  onChange?: (page: number) => void
}

/**
 * Headless pagination model - computes the item list (nav buttons, page numbers,
 * ellipses) with selection, boundary disabling, and controlled/uncontrolled paging.
 */
export function usePagination({
  page: pageProp,
  defaultPage = 1,
  onChange,
  ...range
}: UsePaginationProps): { items: UsePaginationItem[] } {
  const [pageState, setPageState] = useState(defaultPage)
  const page = pageProp ?? pageState

  const handleClick = (value: number) => {
    if (pageProp === undefined) setPageState(value)
    onChange?.(value)
  }

  // An ellipsis goes nowhere: it has no page, and no `onClick`.
  const items = paginationRange({ ...range, page }).map((item): UsePaginationItem => {
    const { page: target } = item
    return target === null ? item : { ...item, onClick: () => handleClick(target) }
  })

  return { items }
}
