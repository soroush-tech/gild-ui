'use client'

import { useContext, type TdHTMLAttributes, type ThHTMLAttributes } from 'react'
import { border, space, system, typography } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { resolveTableCell, tableCellShouldForwardProp } from '@gild-ui/shared/styles/TableCell'
import { BaseView, select, TextScope } from '../base'
import { useTheme } from '../engine/styleEngine'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { onWeb, systemParsers } from '../style/systemProps'
import { tableCellStyles, type TableCellStyleProps } from './Table.styles'
import { TableContext, TableSectionContext } from './TableContext'
import { TableLookContext } from './TableLook'
import type { TableCellProps } from '@gild-ui/react-core/Table/TableCell/TableCell.types'

const OWN = new Set(['span', 'rowAlign', 'dividerColor'])

/** What a cell's element takes beyond a view's: a header's `scope`, its span, its sort to a phone's screen reader. */
type CellElementProps = Pick<ThHTMLAttributes<HTMLTableCellElement>, 'scope'> &
  Pick<TdHTMLAttributes<HTMLTableCellElement>, 'colSpan'> & {
    accessibilityValue?: { text: string }
  }

const CellRoot = styled(BaseView, {
  name: 'TableCell',
  label: 'TableCell',
  shouldForwardProp: (prop, isAttribute) =>
    tableCellShouldForwardProp(prop, isAttribute) && !OWN.has(prop),
  // A cell's colour and type are its text's: the web's text inherits them from the cell, a phone's
  // takes them from the cell's `TextScope`.
  systemProps: [
    ...systemParsers([
      space,
      border,
      system({
        bg: { property: 'backgroundColor', scale: 'background' },
        borderColor: { property: 'borderColor', scale: 'border' },
      }),
    ]),
    ...onWeb([typography, system({ color: { property: 'color', scale: 'text' } })]),
  ],
})<TableCellStyleProps & CellElementProps>(tableCellStyles)

/** The role of a cell to a phone's screen reader: the web's is its tag's (`th` with its `scope`, `td`). */
const roleOf = (isHead: boolean, scope: string | undefined) => {
  if (!isHead) return 'cell'
  return scope === 'row' ? 'rowheader' : 'columnheader'
}

/**
 * A cell: a `th` (with its `scope`) in a `TableHead`, a `td` elsewhere, on the web; on a phone a share of
 * its row (`colSpan` shares), a header or a cell to the screen reader. It takes its density, padding and
 * ellipsis from its `Table` (its own props win); its sort (`sortDirection`) is `aria-sort` on the web
 * and its value to a phone's screen reader. Its props are `@gild-ui/react`'s.
 */
export function TableCell({
  variant,
  align = 'inherit',
  size,
  cellPadding,
  sortDirection,
  hasEllipsis,
  scope,
  colSpan,
  color,
  as,
  children,
  style,
  className,
  ...rest
}: Readonly<TableCellProps>) {
  const theme = useTheme()
  const section = useContext(TableSectionContext)
  const table = useContext(TableContext)
  const look = useContext(TableLookContext)
  const cell = resolveTableCell({
    variant,
    section,
    scope,
    sortDirection,
    hasStickyHeader: table.hasStickyHeader,
  })
  const sizeToken = size ?? table.size ?? themeDefault(theme, 'size', 'md')
  const isEllipsis = hasEllipsis ?? table.hasEllipsis
  const rowAlign = align === 'inherit' ? (look?.align ?? 'left') : align
  return (
    <TextScope
      color={color === undefined ? undefined : theme.text[color]}
      fontSize={theme.sizes[sizeToken].fontSize}
      // A head cell is bold, as the web's `th` is.
      fontWeight={cell.isHead ? 'bold' : undefined}
      textAlign={rowAlign}
      lines={isEllipsis ? 1 : undefined}
    >
      <CellRoot
        as={as ?? (cell.isHead ? 'th' : 'td')}
        role={select({ web: undefined, native: roleOf(cell.isHead, cell.scope) })}
        variant={cell.variant}
        cellAlign={align}
        size={sizeToken}
        cellPadding={cellPadding ?? table.cellPadding}
        hasEllipsis={isEllipsis}
        isSticky={cell.isSticky}
        scope={cell.scope}
        colSpan={colSpan}
        aria-sort={cell.ariaSort}
        accessibilityValue={cell.ariaSort && { text: cell.ariaSort }}
        color={color}
        span={Number(colSpan ?? 1)}
        rowAlign={rowAlign}
        dividerColor={look?.borderColor ?? theme.border.light}
        {...rest}
        {...mergeOverrides({ style, className })}
      >
        {children}
      </CellRoot>
    </TextScope>
  )
}
