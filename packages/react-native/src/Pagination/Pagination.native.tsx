import { space } from '@soroush.tech/styled-system'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { usePagination } from '@gild-ui/react-core/Pagination/hooks/usePagination'
import {
  defaultPaginationItemAriaLabel,
  isPaginationEllipsis,
  PAGINATION_ARIA_LABEL,
  paginationShouldForwardProp,
} from '@gild-ui/shared/styles/Pagination'
import type { PaginationProps } from '@gild-ui/react-core/Pagination/Pagination.types'
import { PaginationItem } from './PaginationItem.native'

// The phone's Pagination, over the same props and the same range as the web's: a view that is a
// navigation landmark to the screen reader, a row of items that wraps, and each item in a view of its
// own, the ellipses hidden from the screen reader.

const PaginationNav = styled('nav', {
  name: 'Pagination',
  label: 'PaginationNav',
  shouldForwardProp: paginationShouldForwardProp,
  systemProps: [space],
})()

const PaginationList = styled('ul', {
  name: 'Pagination',
  slot: 'list',
  label: 'Pagination',
  shouldForwardProp: paginationShouldForwardProp,
})(({ theme }) => ({
  flexDirection: 'row',
  flexWrap: 'wrap',
  alignItems: 'center',
  // The web's quarter of a `rem`.
  gap: theme.space[0.5],
}))

const PaginationListItem = styled('li', { label: 'PaginationListItem' })()

/**
 * Page-number navigation: the pages, the ellipses, and the first, previous, next and last controls,
 * as `PaginationItem`s. `onClick` of an item is a press; `onChange` gets the target page (1-based).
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
      role="navigation"
      aria-label={ariaLabel}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      <PaginationList role="list" {...mergeOverrides(slotProps?.list)}>
        {items.map((item, index) => {
          const isEllipsis = isPaginationEllipsis(item.type)
          return (
            <PaginationListItem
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
