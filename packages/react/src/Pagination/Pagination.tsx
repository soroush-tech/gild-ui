'use client'

import { usePagination } from '@gild-ui/react-core/Pagination/hooks/usePagination'
import { PaginationItem } from './PaginationItem'
import type { SpaceProps } from '@soroush.tech/styled-system'
import { styled } from '@gild-ui/react-core/style/styled'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import type { PaginationProps } from '@gild-ui/react-core/Pagination/Pagination.types'
import {
  defaultPaginationItemAriaLabel,
  isPaginationEllipsis,
  PAGINATION_ARIA_LABEL,
  paginationListStyles,
  paginationShouldForwardProp,
  paginationSystemProps,
} from '@gild-ui/shared/styles/Pagination'

export type { PaginationProps } from '@gild-ui/react-core/Pagination/Pagination.types'

const PaginationNav = styled('nav', {
  name: 'Pagination',
  label: 'PaginationNav',
  shouldForwardProp: paginationShouldForwardProp,
  systemProps: paginationSystemProps,
})<SpaceProps>()

const PaginationList = styled('ul', {
  name: 'Pagination',
  slot: 'list',
  label: 'Pagination',
  shouldForwardProp: paginationShouldForwardProp,
})(paginationListStyles)

export function Pagination({
  count,
  page,
  defaultPage,
  siblingCount,
  boundaryCount,
  disabled,
  shouldShowFirstButton,
  shouldShowLastButton,
  shouldHidePrevButton,
  shouldHideNextButton,
  onChange,
  // undefined color/variant/shape/size flow through to PaginationItem's theme-default resolution.
  color,
  variant,
  shape,
  size,
  getItemAriaLabel = defaultPaginationItemAriaLabel,
  'aria-label': ariaLabel = PAGINATION_ARIA_LABEL,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<PaginationProps>) {
  const { items } = usePagination({
    count,
    page,
    defaultPage,
    siblingCount,
    boundaryCount,
    disabled,
    shouldShowFirstButton,
    shouldShowLastButton,
    shouldHidePrevButton,
    shouldHideNextButton,
    onChange,
  })

  return (
    <PaginationNav
      aria-label={ariaLabel}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      <PaginationList {...slotProps?.list}>
        {items.map((item, index) => {
          const isEllipsis = isPaginationEllipsis(item.type)
          return (
            <li key={`${item.type}-${item.page ?? index}`} aria-hidden={isEllipsis || undefined}>
              <PaginationItem
                type={item.type}
                page={item.page}
                isSelected={item.isSelected}
                disabled={item.isDisabled}
                onClick={item.onClick}
                color={color}
                variant={variant}
                shape={shape}
                size={size}
                aria-label={
                  isEllipsis ? undefined : getItemAriaLabel(item.type, item.page, item.isSelected)
                }
              />
            </li>
          )
        })}
      </PaginationList>
    </PaginationNav>
  )
}
