'use client'

import {
  defaultPaginationItemAriaLabel,
  isPaginationEllipsis,
  PAGINATION_ARIA_LABEL,
  paginationShouldForwardProp,
  paginationSystemProps,
} from '@gild-ui/shared/styles/Pagination'
import { BaseView } from '../base'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import { usePagination } from '@gild-ui/react-core/Pagination/hooks/usePagination'
import { paginationListStyles } from './Pagination.styles'
import { PaginationItem } from './PaginationItem'
import type { PaginationProps } from '@gild-ui/react-core/Pagination/Pagination.types'

const PaginationNav = styled(BaseView, {
  name: 'Pagination',
  label: 'PaginationNav',
  shouldForwardProp: paginationShouldForwardProp,
  systemProps: systemParsers(paginationSystemProps),
})()

const PaginationList = styled(BaseView, {
  name: 'Pagination',
  slot: 'list',
  label: 'Pagination',
  shouldForwardProp: paginationShouldForwardProp,
})(paginationListStyles)

const PaginationListItem = styled(BaseView, { label: 'PaginationListItem' })()

/**
 * Page-number navigation: the pages, the ellipses, and the first, previous, next and last controls, as
 * `PaginationItem`s, in a navigation landmark (`nav`, `ul`, `li` on the web, views a phone's screen
 * reader is told are the same). `onChange` gets the target page (1-based). Its props are
 * `@gild-ui/react`'s.
 */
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
      as="nav"
      aria-label={ariaLabel}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      <PaginationList as="ul" {...mergeOverrides(slotProps?.list)}>
        {items.map((item, index) => {
          const isEllipsis = isPaginationEllipsis(item.type)
          return (
            <PaginationListItem
              as="li"
              key={`${item.type}-${item.page ?? index}`}
              aria-hidden={isEllipsis || undefined}
            >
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
            </PaginationListItem>
          )
        })}
      </PaginationList>
    </PaginationNav>
  )
}
