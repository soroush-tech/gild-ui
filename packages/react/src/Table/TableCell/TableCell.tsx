'use client'

import { useContext } from 'react'
import { TableContext } from '@gild-ui/react-core/Table/TableContext'
import { TableSectionContext } from '@gild-ui/react-core/Table/TableSectionContext'
import { styled } from '@gild-ui/react-core/style/styled'
import {
  resolveTableCell,
  tableCellShouldForwardProp,
  tableCellStyles,
  tableCellSystemProps,
  type TableCellStyleProps,
} from '@gild-ui/shared/styles/TableCell'
import type {
  TableCellAlign,
  TableCellProps,
} from '@gild-ui/react-core/Table/TableCell/TableCell.types'

export type { TableCellProps } from '@gild-ui/react-core/Table/TableCell/TableCell.types'

// `cellAlign`, not `align` - the intrinsic <td>/<th> `align` attribute
// (left|center|right|justify|char) clashes with our `align` (adds 'inherit');
// it drives textAlign only and is never forwarded to the DOM.
interface TableCellBaseProps
  extends Omit<TableCellProps, 'align'>, Omit<TableCellStyleProps, 'theme' | 'size'> {
  cellAlign?: TableCellAlign
}

const TableCellBase = styled('td', {
  name: 'TableCell',
  label: 'TableCell',
  shouldForwardProp: tableCellShouldForwardProp,
  systemProps: tableCellSystemProps,
})<TableCellBaseProps>(...tableCellStyles)

export function TableCell({
  variant,
  align = 'inherit',
  size,
  cellPadding,
  sortDirection,
  hasEllipsis,
  scope,
  as,
  children,
  style,
  className,
  ...rest
}: Readonly<TableCellProps>) {
  const section = useContext(TableSectionContext)
  const table = useContext(TableContext)
  const cell = resolveTableCell({
    variant,
    section,
    scope,
    sortDirection,
    hasStickyHeader: table.hasStickyHeader,
  })

  return (
    <TableCellBase
      as={as ?? (cell.isHead ? 'th' : 'td')}
      variant={cell.variant}
      cellAlign={align}
      size={size ?? table.size}
      cellPadding={cellPadding ?? table.cellPadding}
      hasEllipsis={hasEllipsis ?? table.hasEllipsis}
      isSticky={cell.isSticky}
      scope={cell.scope}
      aria-sort={cell.ariaSort}
      style={style}
      className={className}
      {...rest}
    >
      {children}
    </TableCellBase>
  )
}
