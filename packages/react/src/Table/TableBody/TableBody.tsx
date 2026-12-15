'use client'

import { TableSectionContext } from '../TableSectionContext'
import { styled } from '../../style/styled'
import {
  tableSectionShouldForwardProp,
  tableSectionSystemProps,
} from '@gild-ui/shared/styles/Table'
import type { TableBodyProps } from './TableBody.types'

export type { TableBodyProps } from './TableBody.types'

const TableBodyBase = styled('tbody', {
  name: 'TableBody',
  label: 'TableBody',
  shouldForwardProp: tableSectionShouldForwardProp,
  systemProps: tableSectionSystemProps,
})<TableBodyProps>()

export function TableBody({ as, children, style, className, ...rest }: Readonly<TableBodyProps>) {
  return (
    <TableSectionContext.Provider value="body">
      <TableBodyBase as={as} style={style} className={className} {...rest}>
        {children}
      </TableBodyBase>
    </TableSectionContext.Provider>
  )
}
