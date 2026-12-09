'use client'

import { Children, isValidElement, useContext, useMemo, type ComponentType } from 'react'
import { border, layout, space, system } from '@soroush.tech/styled-system'
import { tableShouldForwardProp } from '@gild-ui/shared/styles/Table'
import { BaseScrollView, BaseView, select } from '../base'
import { useTheme } from '../engine/styleEngine'
import { mergeOverrides } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import { tableRootStyles, tableSectionsStyles, type TableRootStyleProps } from './Table.styles'
import { TableContext } from './TableContext'
import { TableContainerWidthContext, TableLookContext } from './TableLook'
import { TableHead } from './TableSection'
import type { TableProps } from '../../../react/src/Table/Table/Table.types'

type Props = Record<string, unknown>

const TableRoot = styled(BaseView, {
  name: 'Table',
  label: 'Table',
  shouldForwardProp: (prop, isAttribute) =>
    tableShouldForwardProp(prop, isAttribute) && prop !== 'fillWidth',
  systemProps: systemParsers([
    space,
    layout,
    border,
    system({ bg: { property: 'backgroundColor', scale: 'background' } }),
  ]),
  // The frame's colour is a token of `theme.border`, which the table resolves itself.
  ownProps: ['borderColor'],
})<TableRootStyleProps>(tableRootStyles) as unknown as ComponentType<Props>

// A phone's sections with a sticky head: a scroll view inside the frame, which keeps the head at its top.
const TableSections = styled(BaseScrollView, { label: 'TableSections' })(
  tableSectionsStyles
) as unknown as ComponentType<Props>

/**
 * A data table, and the cell config it gives its cells through `TableContext`: density, padding, a
 * sticky header, the sort icons, the ellipsis and the rows' color. A `table` on the web, the same markup
 * as `@gild-ui/react`'s; a framed column of rows on a phone, a table to the screen reader. Its props are
 * `@gild-ui/react`'s.
 */
export function Table({
  // undefined resolves to themeDefault(theme, 'size', 'md') where the size is consumed.
  size,
  cellPadding = 'normal',
  hasStickyHeader = false,
  shouldHideSortIcon = true,
  hasEllipsis = false,
  color,
  align,
  borderColor,
  as,
  children,
  style,
  className,
  ...rest
}: Readonly<TableProps>) {
  const theme = useTheme()
  const fillWidth = useContext(TableContainerWidthContext)
  const frameColor = theme.border[borderColor ?? 'light']
  const value = useMemo(
    () => ({ size, cellPadding, hasStickyHeader, shouldHideSortIcon, hasEllipsis, color }),
    [size, cellPadding, hasStickyHeader, shouldHideSortIcon, hasEllipsis, color]
  )
  const look = useMemo(() => ({ align, borderColor: frameColor }), [align, frameColor])
  const sections = Children.toArray(children)
  const headIndex = hasStickyHeader
    ? sections.findIndex((section) => isValidElement(section) && section.type === TableHead)
    : -1
  return (
    <TableContext.Provider value={value}>
      <TableLookContext.Provider value={look}>
        <TableRoot
          as={as ?? 'table'}
          role={select({ web: undefined, native: 'table' })}
          tableAlign={align}
          borderColor={borderColor}
          fillWidth={fillWidth}
          {...rest}
          {...mergeOverrides({ style, className })}
        >
          {headIndex === -1
            ? children
            : select({
                // The web's head cells stick by their style, in the table's own layout.
                web: children,
                native: (
                  <TableSections stickyHeaderIndices={[headIndex]} nestedScrollEnabled>
                    {sections}
                  </TableSections>
                ),
              })}
        </TableRoot>
      </TableLookContext.Provider>
    </TableContext.Provider>
  )
}
