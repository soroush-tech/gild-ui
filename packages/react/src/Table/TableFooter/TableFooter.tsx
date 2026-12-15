'use client'

import { TableSectionContext } from '../TableSectionContext'
import { styled } from '../../style/styled'
import {
  tableSectionShouldForwardProp,
  tableSectionSystemProps,
} from '@gild-ui/shared/styles/Table'
import type { TableFooterProps } from './TableFooter.types'

export type { TableFooterProps } from './TableFooter.types'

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
