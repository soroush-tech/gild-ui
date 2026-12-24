'use client'

import { useContext } from 'react'
import { TableContext } from '@gild-ui/react-core/Table/TableContext'
import { styled } from '@gild-ui/react-core/style/styled'
import {
  tableRowShouldForwardProp,
  tableRowStyles,
  tableRowSystemProps,
} from '@gild-ui/shared/styles/TableRow'
import type { TableRowProps } from '@gild-ui/react-core/Table/TableRow/TableRow.types'

export type { TableRowProps } from '@gild-ui/react-core/Table/TableRow/TableRow.types'

// Hover/selected fill the row from the palette (like Button): the light shade on
// hover, the dark shade when selected, both paired with the palette's contrastText.
const TableRowBase = styled('tr', {
  name: 'TableRow',
  label: 'TableRow',
  shouldForwardProp: tableRowShouldForwardProp,
  systemProps: tableRowSystemProps,
})<TableRowProps>(...tableRowStyles)

export function TableRow({ color, style, className, ...rest }: Readonly<TableRowProps>) {
  // Resolution: explicit prop → enclosing Table's broadcast → 'primary' (in the style fns).
  const table = useContext(TableContext)
  return <TableRowBase color={color ?? table.color} style={style} className={className} {...rest} />
}
