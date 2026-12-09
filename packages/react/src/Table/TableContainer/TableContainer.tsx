'use client'

import { styled } from '../../style/styled'
import { View } from '../../View'
import { tableContainerStyles } from '@gild-ui/shared/styles/Table'
import type { TableContainerProps } from './TableContainer.types'

export type { TableContainerProps } from './TableContainer.types'

const TableContainerRoot = styled(View, {
  name: 'TableContainer',
  label: 'TableContainer',
})(tableContainerStyles)

/**
 * Scroll wrapper for `Table` - wide tables scroll horizontally inside it
 * instead of breaking the page layout. Give it a bounded height to make
 * `Table`'s `hasStickyHeader` stick.
 */
export function TableContainer({ style, className, ...rest }: Readonly<TableContainerProps>) {
  return <TableContainerRoot style={style} className={className} {...rest} />
}
