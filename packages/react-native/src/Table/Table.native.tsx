import { Children, isValidElement, useContext, useMemo } from 'react'
import { ScrollView } from 'react-native'
import {
  border,
  layout,
  space,
  system,
  type BorderProps,
  type LayoutProps,
  type SpaceProps,
} from '@soroush.tech/styled-system'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { TableContext } from '@gild-ui/react-core/Table/TableContext'
import { tableBorderColor, tableShouldForwardProp } from '@gild-ui/shared/styles/Table'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import type { TableProps } from '@gild-ui/react-core/Table/Table/Table.types'
import { TableContainerWidthContext, TableLookContext } from './TableLook'
import { TableHead } from './TableSection.native'

// The phone's Table, over the same props as the web's: a view that is a table to the screen reader,
// framed, with its rows in a column. A phone has no table layout: the rows are views of cells (see
// `TableCell`). With `hasStickyHeader`, its sections are in a vertical scroll view that keeps the
// `TableHead` at its top while the body scrolls under it - given a bounded height (`maxHeight`).

interface TableRootProps {
  theme: StyleTheme
  frameColor: string
  isRounded: boolean
  fillWidth?: number
}

const TableRoot = styled('table', {
  name: 'Table',
  label: 'Table',
  shouldForwardProp: (prop: string) =>
    tableShouldForwardProp(prop) && !['frameColor', 'isRounded', 'fillWidth'].includes(prop),
  // `border` without `borderColor`, which the frame resolves against `theme.border`.
  systemProps: [
    space,
    layout,
    border,
    system({ bg: { property: 'backgroundColor', scale: 'background' } }),
  ],
  // Its style props are read by their parsers, in place of a table's own `border` and `width` attributes.
})<Omit<TableRootProps, 'theme'> & SpaceProps & LayoutProps & BorderProps>(
  ({ theme, frameColor, isRounded, fillWidth }: TableRootProps) => ({
    flexDirection: 'column',
    borderWidth: theme.borderWidths.thin,
    borderColor: frameColor,
    ...(isRounded && { overflow: 'hidden' }),
    // As wide as the container around it, at least: a wider table scrolls across in it.
    ...(fillWidth !== undefined && { minWidth: fillWidth }),
  })
)

/** The index of the `TableHead` among the sections, or -1. */
const headIndex = (sections: ReturnType<typeof Children.toArray>) =>
  sections.findIndex((section) => isValidElement(section) && section.type === TableHead)

/**
 * A data table: a framed view of rows, and the cell config it gives its cells through `TableContext` -
 * density, padding, a sticky header, the sort icons, the ellipsis and the rows' color.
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
  // A phone has one kind of view.
  as: _as,
  children,
  style,
  className,
  ...rest
}: Readonly<TableProps>) {
  const theme = useTheme()
  const fillWidth = useContext(TableContainerWidthContext)
  const frameColor = tableBorderColor({ theme, borderColor })
  const value = useMemo(
    () => ({ size, cellPadding, hasStickyHeader, shouldHideSortIcon, hasEllipsis, color }),
    [size, cellPadding, hasStickyHeader, shouldHideSortIcon, hasEllipsis, color]
  )
  const look = useMemo(() => ({ align, borderColor: frameColor }), [align, frameColor])
  const sections = Children.toArray(children)
  const stickyIndex = hasStickyHeader ? headIndex(sections) : -1
  return (
    <TableContext.Provider value={value}>
      <TableLookContext.Provider value={look}>
        <TableRoot
          role="table"
          frameColor={frameColor}
          isRounded={Boolean(rest.borderRadius)}
          fillWidth={fillWidth}
          {...rest}
          {...mergeOverrides({ style, className })}
        >
          {stickyIndex === -1 ? (
            children
          ) : (
            <ScrollView stickyHeaderIndices={[stickyIndex]} nestedScrollEnabled>
              {sections}
            </ScrollView>
          )}
        </TableRoot>
      </TableLookContext.Provider>
    </TableContext.Provider>
  )
}
