import { useContext } from 'react'
import { at, state } from '@umber-style/react-native'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '../../../react/src/style/styled'
import { useTheme } from '../../../react/src/styleEngine'
import { TableContext } from '../../../react/src/Table/TableContext'
import {
  tableRowHoverFill,
  tableRowPalette,
  tableRowSelectedFill,
  tableRowShouldForwardProp,
  tableRowSystemProps,
  type TableRowStyleProps,
} from '@gild-ui/shared/styles/TableRow'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import type { TableRowProps } from '../../../react/src/Table/TableRow/TableRow.types'
import { TableToneContext } from './TableLook'

// The phone's TableRow, over the same props as the web's: a view of cells side by side, a row to the
// screen reader. A selected row is filled as on the web, and its cells' text takes the contrast color.
// A phone has no hover: a row given `onClick` is a pressable, and `isHoverable` is its pressed look.

const RowRoot = styled('tr', {
  name: 'TableRow',
  label: 'TableRow',
  shouldForwardProp: tableRowShouldForwardProp,
  systemProps: tableRowSystemProps,
})<Omit<TableRowStyleProps, 'theme'>>((props: TableRowStyleProps) => ({
  flexDirection: 'row',
  alignItems: 'stretch',
  ...(props.isSelected && { backgroundColor: tableRowSelectedFill(props).backgroundColor }),
  ...(props.isHoverable &&
    at(state('pressed'), { backgroundColor: tableRowHoverFill(props).backgroundColor })),
}))

/** A row of a `Table`: it fills when `isSelected`, and takes a press when given `onClick`. */
export function TableRow({
  color,
  isSelected,
  // A phone has one kind of view: a row with a press is a pressable.
  as: _as,
  style,
  className,
  ...rest
}: Readonly<TableRowProps>) {
  // Resolution: explicit prop → enclosing Table's broadcast → 'primary' (in the style functions).
  const table = useContext(TableContext)
  const parentTone = useContext(TableToneContext)
  const theme = useTheme() as unknown as StyleTheme
  const resolvedColor = color ?? table.color
  const tone = isSelected
    ? tableRowPalette({ theme, color: resolvedColor }).contrastText
    : parentTone
  return (
    <TableToneContext.Provider value={tone}>
      <RowRoot
        role="row"
        as={rest.onClick ? 'button' : undefined}
        color={resolvedColor}
        isSelected={isSelected}
        {...rest}
        {...mergeOverrides({ style, className })}
      />
    </TableToneContext.Provider>
  )
}
