'use client'

import type { ElementType } from 'react'
import { styled } from '../../style/styled'
import { View, type ViewProps } from '../../View'

export interface TableContainerProps extends ViewProps {
  as?: ElementType
}

const TableContainerRoot = styled(View, {
  name: 'TableContainer',
  label: 'TableContainer',
})({
  overflowX: 'auto',
})

/**
 * Scroll wrapper for `Table` - wide tables scroll horizontally inside it
 * instead of breaking the page layout. Give it a bounded height to make
 * `Table`'s `hasStickyHeader` stick.
 */
export function TableContainer({ style, className, ...rest }: Readonly<TableContainerProps>) {
  return <TableContainerRoot style={style} className={className} {...rest} />
}
