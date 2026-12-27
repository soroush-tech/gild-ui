'use client'

import { useMemo, type TableHTMLAttributes } from 'react'
import { TableContext } from '@gild-ui/react-core/Table/TableContext'
import { styled } from '@gild-ui/react-core/style/styled'
import {
  tableShouldForwardProp,
  tableStyles,
  tableSystemProps,
  type TableStyleProps,
} from '@gild-ui/shared/styles/Table'
import type { TableAlign, TableProps } from '@gild-ui/react-core/Table/Table/Table.types'

export type { TableProps } from '@gild-ui/react-core/Table/Table/Table.types'

// `tableAlign`, not `align` - the intrinsic <table align> attribute (left|center|
// right) clashes with our TableAlign (adds 'justify'); it drives textAlign only.
interface TableBaseProps extends Omit<TableProps, 'align'> {
  tableAlign?: TableAlign
}

// Render through a wrapper whose prop type omits the deprecated presentational
// <table align|width|border> attributes, so the styled-system Layout/Border
// props don't clash with them under `as` polymorphism. `shouldForwardProp`
// already keeps those styled-system props off the DOM at runtime.
const TableElement = (
  props: Readonly<Omit<TableHTMLAttributes<HTMLTableElement>, 'align' | 'width' | 'border'>>
) => <table {...props} />

const TableBase = styled(TableElement, {
  name: 'Table',
  label: 'Table',
  shouldForwardProp: tableShouldForwardProp,
  systemProps: tableSystemProps,
})<TableBaseProps & Omit<TableStyleProps, 'theme'>>(...tableStyles)

export function Table({
  // undefined resolves to themeDefault(theme, 'size', 'md') where the size is consumed.
  size,
  cellPadding = 'normal',
  hasStickyHeader = false,
  shouldHideSortIcon = true,
  hasEllipsis = false,
  color,
  align,
  as,
  children,
  style,
  className,
  ...rest
}: Readonly<TableProps>) {
  const value = useMemo(
    () => ({ size, cellPadding, hasStickyHeader, shouldHideSortIcon, hasEllipsis, color }),
    [size, cellPadding, hasStickyHeader, shouldHideSortIcon, hasEllipsis, color]
  )
  return (
    <TableContext.Provider value={value}>
      <TableBase as={as} tableAlign={align} style={style} className={className} {...rest}>
        {children}
      </TableBase>
    </TableContext.Provider>
  )
}
