import { defineComponent, h, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, flag, rootProps } from '../props'
import { mergeOverrides } from '../overrides'
import {
  defaultPaginationItemAriaLabel,
  isPaginationEllipsis,
  PAGINATION_ARIA_LABEL,
  paginationListStyles,
  paginationShouldForwardProp,
  paginationSystemProps,
} from '@gild-ui/shared/styles/Pagination'
import { PaginationItem } from './PaginationItem'
import { usePagination } from './usePagination'
import type { PaginationEmits, PaginationProps, PaginationSlots } from './Pagination.types'

const PaginationNav = styled('nav', {
  name: 'Pagination',
  label: 'PaginationNav',
  shouldForwardProp: paginationShouldForwardProp,
  systemProps: paginationSystemProps,
})()

const PaginationList = styled('ul', {
  name: 'Pagination',
  slot: 'list',
  label: 'Pagination',
  shouldForwardProp: paginationShouldForwardProp,
})(paginationListStyles)

/**
 * Page-number navigation: a `nav` landmark with the pages, ellipses, and the first, previous, next
 * and last controls, as `PaginationItem`s. `v-model` is the current page (1-based); a press emits
 * `change` with the target page.
 */
export const Pagination = defineComponent<
  PaginationProps,
  PaginationEmits,
  string,
  SlotsType<PaginationSlots>
>(
  (props, { attrs, emit }) => {
    const { items } = usePagination(() => ({
      count: props.count,
      page: props.modelValue ?? props.page,
      defaultPage: props.defaultPage,
      siblingCount: props.siblingCount,
      boundaryCount: props.boundaryCount,
      disabled: props.disabled,
      shouldShowFirstButton: props.shouldShowFirstButton,
      shouldShowLastButton: props.shouldShowLastButton,
      shouldHidePrevButton: props.shouldHidePrevButton,
      shouldHideNextButton: props.shouldHideNextButton,
      onChange: (page: number) => {
        emit('update:modelValue', page)
        emit('change', page)
      },
    }))
    return () => {
      // undefined color/variant/shape/size flow through to PaginationItem's theme-default resolution.
      const { color, variant, shape, size, slotProps, style } = props
      const getItemAriaLabel = props.getItemAriaLabel ?? defaultPaginationItemAriaLabel
      return h(
        PaginationNav,
        { 'aria-label': PAGINATION_ARIA_LABEL, ...rootProps({ slotProps, style }, attrs) },
        () =>
          h(PaginationList, mergeOverrides(slotProps?.list), () =>
            items.value.map((item, index) => {
              const isEllipsis = isPaginationEllipsis(item.type)
              return h(
                'li',
                {
                  key: `${item.type}-${item.page ?? index}`,
                  'aria-hidden': isEllipsis ? 'true' : undefined,
                },
                [
                  h(
                    PaginationItem,
                    {
                      type: item.type,
                      isSelected: item.isSelected,
                      disabled: item.isDisabled,
                      onClick: item.onClick,
                      color,
                      variant,
                      shape,
                      size,
                      'aria-label': isEllipsis
                        ? undefined
                        : getItemAriaLabel(item.type, item.page, item.isSelected),
                    },
                    { page: () => String(item.page) }
                  ),
                ]
              )
            })
          )
      )
    }
  },
  {
    name: 'Pagination',
    inheritAttrs: false,
    props: {
      count: null,
      ...declare(
        'page',
        'modelValue',
        'defaultPage',
        'siblingCount',
        'boundaryCount',
        'color',
        'variant',
        'shape',
        'size',
        'getItemAriaLabel',
        'slotProps',
        'style'
      ),
      disabled: flag,
      shouldShowFirstButton: flag,
      shouldShowLastButton: flag,
      shouldHidePrevButton: flag,
      shouldHideNextButton: flag,
    },
    emits: {
      change: () => true,
      'update:modelValue': () => true,
    },
    slots: {},
  }
)
