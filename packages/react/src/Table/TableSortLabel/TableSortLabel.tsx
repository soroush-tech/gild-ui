'use client'

import { useContext } from 'react'
import { TableContext } from '@gild-ui/react-core/Table/TableContext'
import { Icon } from '#src/Icon'
import type { SpaceProps } from '@soroush.tech/styled-system'
import { styled } from '@gild-ui/react-core/style/styled'
import { mergeOverrides } from '@gild-ui/react-core/style/overrides'
import {
  resolveTableSortIconHidden,
  tableSortLabelIconShouldForwardProp,
  tableSortLabelIconStyles,
  tableSortLabelShouldForwardProp,
  tableSortLabelStyles,
  tableSortLabelSystemProps,
  type TableSortIconStyleProps,
  type TableSortLabelStyleProps,
} from '@gild-ui/shared/styles/TableSortLabel'
import type { TableSortLabelProps } from '@gild-ui/react-core/Table/TableSortLabel/TableSortLabel.types'

export type { TableSortLabelProps } from '@gild-ui/react-core/Table/TableSortLabel/TableSortLabel.types'

// A lean inline button that inherits the cell's typography and color - the
// active column keeps the header's color; the icon alone signals sort state.
const SortLabelRoot = styled('button', {
  name: 'TableSortLabel',
  label: 'TableSortLabel',
  shouldForwardProp: tableSortLabelShouldForwardProp,
  systemProps: tableSortLabelSystemProps,
})<TableSortLabelStyleProps & SpaceProps>(...tableSortLabelStyles)

const SortIcon = styled(Icon, {
  name: 'TableSortLabel',
  slot: 'icon',
  label: 'TableSortLabelIcon',
  shouldForwardProp: tableSortLabelIconShouldForwardProp,
})<Required<TableSortIconStyleProps>>(...tableSortLabelIconStyles)

export function TableSortLabel({
  isActive = false,
  direction = 'asc',
  shouldHideSortIcon,
  iconName = 'arrow_upward',
  iconProps,
  type = 'button',
  children,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<TableSortLabelProps>) {
  // Resolution: explicit prop → enclosing Table's context → default (hidden).
  const table = useContext(TableContext)
  const resolvedHideSortIcon = resolveTableSortIconHidden(
    shouldHideSortIcon,
    table.shouldHideSortIcon
  )

  return (
    <SortLabelRoot
      isActive={isActive}
      shouldHideSortIcon={resolvedHideSortIcon}
      type={type}
      {...mergeOverrides(slotProps?.root, { style, className })}
      {...rest}
    >
      {children}
      <SortIcon
        name={iconName}
        size="1em"
        color="inherit"
        isDescending={direction === 'desc'}
        isActive={isActive}
        shouldHideSortIcon={resolvedHideSortIcon}
        {...iconProps}
        {...mergeOverrides({ style: iconProps?.style, className: 'sort-icon' }, slotProps?.icon)}
      />
    </SortLabelRoot>
  )
}
