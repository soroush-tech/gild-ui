'use client'

import { TableSectionContext } from '@gild-ui/react-core/Table/TableSectionContext'
import { styled } from '@gild-ui/react-core/style/styled'
import {
  tableSectionShouldForwardProp,
  tableSectionSystemProps,
} from '@gild-ui/shared/styles/Table'
import type { TableFooterProps } from '@gild-ui/react-core/Table/TableFooter/TableFooter.types'

export type { TableFooterProps } from '@gild-ui/react-core/Table/TableFooter/TableFooter.types'

const TableFooterBase = styled('tfoot', {
  name: 'TableFooter',
  label: 'TableFooter',
  shouldForwardProp: tableSectionShouldForwardProp,
  systemProps: tableSectionSystemProps,
})<TableFooterProps>()

export function TableFooter({
  as,
  children,
  style,
  className,
  ...rest
}: Readonly<TableFooterProps>) {
  return (
    <TableSectionContext.Provider value="footer">
      <TableFooterBase as={as} style={style} className={className} {...rest}>
        {children}
      </TableFooterBase>
    </TableSectionContext.Provider>
  )
}
