'use client'

import { type HTMLAttributes } from 'react'
import {
  usePagination,
  type PaginationItemType,
  type UsePaginationProps,
} from './hooks/usePagination'
import {
  PaginationItem,
  type PaginationItemColor,
  type PaginationItemShape,
  type PaginationItemSize,
  type PaginationItemVariant,
} from './PaginationItem'
import type { SpaceProps } from '@soroush.tech/styled-system'
import { styled } from '../style/styled'
import { mergeOverrides, type SlotProps, type StyleOverride } from '../style/overrides'
import type { PaginationSlot } from './Pagination.types'
import { createShouldForwardProp, props } from '@soroush.tech/styled-system/should-forward-prop'
import { space } from '@soroush.tech/styled-system'

export type PaginationColor = PaginationItemColor
export type PaginationVariant = PaginationItemVariant
export type PaginationShape = PaginationItemShape
export type PaginationSize = PaginationItemSize

export interface PaginationProps
  extends
    Omit<HTMLAttributes<HTMLElement>, 'color' | 'onChange' | 'style'>,
    UsePaginationProps,
    SpaceProps {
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
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. It wins over `slotProps.root.style`. */
  style?: StyleOverride
  /** Overrides for the slots a theme can style: `style`, `className`, `data-*` and `aria-*`. */
  slotProps?: SlotProps<PaginationSlot>
}

const defaultGetItemAriaLabel = (
  type: PaginationItemType,
  page: number | null,
  isSelected: boolean
) => {
  if (type === 'page') return isSelected ? `page ${page}` : `Go to page ${page}`
  return `Go to ${type} page`
}

const shouldForwardProp = createShouldForwardProp([...props])

const PaginationNav = styled('nav', {
  name: 'Pagination',
  label: 'PaginationNav',
  shouldForwardProp,
  systemProps: [space],
})<SpaceProps>()

const PaginationList = styled('ul', {
  name: 'Pagination',
  slot: 'list',
  label: 'Pagination',
  shouldForwardProp,
})({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '0.25rem',
  listStyle: 'none',
  margin: 0,
  padding: 0,
})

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
  getItemAriaLabel = defaultGetItemAriaLabel,
  'aria-label': ariaLabel = 'pagination navigation',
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
          const isEllipsis = item.type === 'start-ellipsis' || item.type === 'end-ellipsis'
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
