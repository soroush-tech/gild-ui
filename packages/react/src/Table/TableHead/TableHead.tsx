'use client'

import { TableSectionContext } from '../TableSectionContext'
import { styled } from '../../style/styled'
import {
  tableSectionShouldForwardProp,
  tableSectionSystemProps,
} from '@gild-ui/shared/styles/Table'
import type { TableHeadProps } from './TableHead.types'

export type { TableHeadProps } from './TableHead.types'

const TableHeadBase = styled('thead', {
  name: 'TableHead',
  label: 'TableHead',
  shouldForwardProp: tableSectionShouldForwardProp,
  systemProps: tableSectionSystemProps,
})<TableHeadProps>()

export function TableHead({ as, children, style, className, ...rest }: Readonly<TableHeadProps>) {
  return (
    <TableSectionContext.Provider value="head">
      <TableHeadBase as={as} style={style} className={className} {...rest}>
        {children}
      </TableHeadBase>
    </TableSectionContext.Provider>
  )
}
