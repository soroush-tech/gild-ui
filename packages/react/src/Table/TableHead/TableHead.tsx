'use client'

import { TableSectionContext } from '@gild-ui/react-core/Table/TableSectionContext'
import { styled } from '@gild-ui/react-core/style/styled'
import {
  tableSectionShouldForwardProp,
  tableSectionSystemProps,
} from '@gild-ui/shared/styles/Table'
import type { TableHeadProps } from '@gild-ui/react-core/Table/TableHead/TableHead.types'

export type { TableHeadProps } from '@gild-ui/react-core/Table/TableHead/TableHead.types'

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
