'use client'

import { Icon } from '#src/Icon'
import type { SpaceProps } from '@soroush.tech/styled-system'
import { styled } from '@gild-ui/react-core/style/styled'
import { dir } from '@umber-style/rtl'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import type { PaginationItemProps } from '@gild-ui/react-core/Pagination/PaginationItem/PaginationItem.types'
import {
  paginationEllipsisStyles,
  paginationGlyphTransform,
  paginationItemShouldForwardProp,
  paginationItemStyles,
  paginationItemSystemProps,
  paginationNavIcons,
  type PaginationItemStyleProps,
} from '@gild-ui/shared/styles/PaginationItem'
import { isPaginationEllipsis } from '@gild-ui/shared/styles/Pagination'

export type { PaginationItemProps } from '@gild-ui/react-core/Pagination/PaginationItem/PaginationItem.types'

type ItemStyleProps = Omit<PaginationItemStyleProps, 'theme'>

// The first, previous, next and last glyphs point along the row: right to left they turn around, as
// the other glyphs of the library that point the way something goes.
const mirroredGlyphs = { '& svg': { transform: dir(paginationGlyphTransform) } }

const ItemRoot = styled('button', {
  name: 'PaginationItem',
  label: 'PaginationItem',
  shouldForwardProp: paginationItemShouldForwardProp,
  systemProps: paginationItemSystemProps,
})<ItemStyleProps & SpaceProps>(...paginationItemStyles, mirroredGlyphs)

const Ellipsis = styled('span', {
  name: 'PaginationItem',
  slot: 'ellipsis',
  label: 'PaginationEllipsis',
  shouldForwardProp: paginationItemShouldForwardProp,
  systemProps: paginationItemSystemProps,
})<ItemStyleProps & SpaceProps>(...paginationEllipsisStyles)

export function PaginationItem({
  type = 'page',
  page,
  isSelected = false,
  // undefined color/variant/shape/size resolve to theme.defaults in the styled layer.
  color,
  variant,
  shape,
  size,
  as,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<PaginationItemProps>) {
  if (isPaginationEllipsis(type)) {
    const { disabled: _disabled, onClick: _onClick, ...ellipsisRest } = rest
    return (
      <Ellipsis
        as={as}
        size={size}
        {...ellipsisRest}
        {...mergeOverrides(slotProps?.ellipsis, { style, className })}
      >
        ...
      </Ellipsis>
    )
  }

  return (
    <ItemRoot
      as={as}
      type={as === undefined ? 'button' : undefined}
      isSelected={isSelected}
      color={color}
      variant={variant}
      shape={shape}
      size={size}
      aria-current={isSelected ? 'page' : undefined}
      {...rest}
      {...mergeOverrides(slotProps?.root, { style, className })}
    >
      {type === 'page' ? (
        page
      ) : (
        <Icon name={paginationNavIcons[type]} size="1.25em" color="inherit" />
      )}
    </ItemRoot>
  )
}
