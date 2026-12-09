'use client'

import { useContext, type ComponentType } from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import {
  resolveTableSortIconHidden,
  tableSortLabelIconShouldForwardProp,
  tableSortLabelShouldForwardProp,
  tableSortLabelSystemProps,
} from '@gild-ui/shared/styles/TableSortLabel'
import { BasePressable, select } from '../base'
import { useTheme } from '../engine/styleEngine'
import { Icon } from '../Icon'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import {
  tableSortIconStyles,
  tableSortLabelStyles,
  type TableSortIconStyleProps,
  type TableSortLabelStyleProps,
} from './Table.styles'
import { TableContext } from './TableContext'
import type { TableSortLabelProps } from '../../../react/src/Table/TableSortLabel/TableSortLabel.types'

type Props = Record<string, unknown>

const SortLabelRoot = styled(BasePressable, {
  name: 'TableSortLabel',
  label: 'TableSortLabel',
  shouldForwardProp: tableSortLabelShouldForwardProp,
  systemProps: systemParsers(tableSortLabelSystemProps),
})<TableSortLabelStyleProps>(...tableSortLabelStyles) as unknown as ComponentType<Props>

const SortIcon = styled(Icon, {
  name: 'TableSortLabel',
  slot: 'icon',
  label: 'TableSortLabelIcon',
  shouldForwardProp: tableSortLabelIconShouldForwardProp,
})<TableSortIconStyleProps>(tableSortIconStyles) as unknown as ComponentType<Props>

/**
 * The sort control of a column header: a `button` on the web, the platform's pressable on a phone, with
 * its label and an arrow that turns over for a descending sort. An inactive column's arrow is hidden
 * unless its table keeps it in view (dimmed); the web reveals it under the pointer and the keyboard's
 * focus. Its props are `@gild-ui/react`'s.
 */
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
  // Resolution: explicit prop, then the enclosing Table's context, then hidden.
  const table = useContext(TableContext)
  const theme = useTheme()
  const resolvedHideSortIcon = resolveTableSortIconHidden(
    shouldHideSortIcon,
    table.shouldHideSortIcon
  )
  const sizeToken = table.size ?? themeDefault(theme, 'size', 'md')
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
        // The size of the label's text: `1em` on the web, the cell's size in points on a phone.
        size={select<string | number>({
          web: '1em',
          native: theme.fontSizes[theme.sizes[sizeToken].fontSize],
        })}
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
