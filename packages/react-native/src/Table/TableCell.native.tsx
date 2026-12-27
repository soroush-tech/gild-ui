import { useContext, type ReactNode } from 'react'
import { border, space, system, typography } from '@soroush.tech/styled-system'
import { themeDefault } from '@gild-ui/core/theme'
import { mergeOverrides } from '../platform/overrides'
import { inTextRuns } from '../platform/textRuns'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import { TableContext } from '@gild-ui/react-core/Table/TableContext'
import { TableSectionContext } from '@gild-ui/react-core/Table/TableSectionContext'
import {
  resolveTableCell,
  tableCellShouldForwardProp,
  tableCellSizeStyles,
  tableCellStickyBackground,
  type TableCellStyleProps,
} from '@gild-ui/shared/styles/TableCell'
import type { TableAlign } from '@gild-ui/shared/props/Table'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'
import type { TableCellProps } from '@gild-ui/react-core/Table/TableCell/TableCell.types'
import { TableLookContext, TableToneContext } from './TableLook'

// The phone's TableCell, over the same props as the web's: a view in its row, a column header, a row
// header or a cell to the screen reader, with its text in a text of the cell's size, color and
// alignment. A phone has no table layout: a cell takes an equal share of its row - `colSpan` shares -
// so the columns line up when the rows have the same cells; a column's own width is its cells' `style`.
// The sort of a column (`aria-sort` on the web) is the value of its header to the screen reader.

/** Where a cell's content sits along its row, for each alignment. */
const justify: Record<TableAlign, string> = {
  left: 'flex-start',
  center: 'center',
  right: 'flex-end',
  justify: 'flex-start',
}

interface CellRootProps extends TableCellStyleProps {
  /** Its sort, to the screen reader. */
  accessibilityValue?: { text: string }
  span: number
  align: TableAlign
  dividerColor?: string
}

const ownProps = new Set(['span', 'align', 'dividerColor'])

const CellRoot = styled('td', {
  name: 'TableCell',
  label: 'TableCell',
  shouldForwardProp: (prop: string) => tableCellShouldForwardProp(prop) && !ownProps.has(prop),
  // `color` and the typography props are its text's on a phone: the view takes the rest.
  systemProps: [
    space,
    border,
    system({
      bg: { property: 'backgroundColor', scale: 'background' },
      borderColor: { property: 'borderColor', scale: 'border' },
    }),
  ],
})<Omit<CellRootProps, 'theme'>>((props: CellRootProps) => {
  const { theme, span, align, dividerColor, isSticky } = props
  const { fontSize: _fontSize, ...box } = tableCellSizeStyles(props)
  return {
    ...box,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: justify[align],
    flexGrow: span,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    // The row divider, in the table's border color.
    borderBottomWidth: theme.borderWidths.thin,
    borderBottomColor: dividerColor,
    ...(isSticky && { backgroundColor: tableCellStickyBackground(theme) }),
  }
})

interface CellTextProps {
  theme: StyleTheme
  sizeToken: keyof Theme['sizes']
  isHead: boolean
  align: TableAlign
  tone?: string
}

// The cell's typography props come last, so they win over its own look.
const CellText = styled('span', {
  label: 'TableCellText',
  shouldForwardProp: (prop: string) => !['sizeToken', 'isHead', 'align', 'tone'].includes(prop),
})<Omit<CellTextProps, 'theme'> & { numberOfLines?: number }>(
  ({ theme, sizeToken, isHead, align, tone }: CellTextProps) => ({
    flexShrink: 1,
    fontSize: theme.fontSizes[theme.sizes[sizeToken].fontSize],
    textAlign: align,
    // A header cell is bold, as the web's `th` is.
    ...(isHead && { fontWeight: 'bold' }),
    ...(tone !== undefined && { color: tone }),
  }),
  typography
)

/** The names of the typography props, which go to the text. */
const typographyNames = new Set<string>(typography.propNames)

/** The typography props of `props`, and the others. */
const splitTypography = (props: Record<string, unknown>) => {
  const text: Record<string, unknown> = {}
  const view: Record<string, unknown> = {}
  for (const [name, value] of Object.entries(props)) {
    if (typographyNames.has(name)) text[name] = value
    else view[name] = value
  }
  return [text, view] as const
}

/**
 * A cell: a column header in a `TableHead`, a cell elsewhere. It takes its density, padding and
 * ellipsis from its `Table` (its own props win), and its text the table's alignment.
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
  // A phone has one kind of view.
  as: _as,
  children,
  style,
  className,
  ...rest
}: Readonly<TableCellProps>) {
  const theme = useTheme()
  const section = useContext(TableSectionContext)
  const table = useContext(TableContext)
  const look = useContext(TableLookContext)
  const tone = useContext(TableToneContext)
  const cell = resolveTableCell({
    variant,
    section,
    scope,
    sortDirection,
    hasStickyHeader: table.hasStickyHeader,
  })
  const resolvedAlign = align === 'inherit' ? (look?.align ?? 'left') : align
  const sizeToken = size ?? table.size ?? themeDefault(theme, 'size', 'md')
  const [textProps, viewProps] = splitTypography(rest)
  let role = 'cell'
  if (cell.isHead) role = cell.scope === 'row' ? 'rowheader' : 'columnheader'
  const text = (content: ReactNode, key: string) => (
    <CellText
      key={key}
      sizeToken={sizeToken}
      isHead={cell.isHead}
      align={resolvedAlign}
      tone={color === undefined ? tone : theme.text[color]}
      numberOfLines={(hasEllipsis ?? table.hasEllipsis) ? 1 : undefined}
      {...textProps}
    >
      {content}
    </CellText>
  )
  return (
    <CellRoot
      role={role}
      accessibilityValue={cell.ariaSort && { text: cell.ariaSort }}
      span={Number(colSpan ?? 1)}
      align={resolvedAlign}
      dividerColor={look?.borderColor ?? theme.border.light}
      size={sizeToken}
      cellPadding={cellPadding ?? table.cellPadding}
      isSticky={cell.isSticky}
      {...viewProps}
      {...mergeOverrides({ style, className })}
    >
      {/* Each run of text in one text: a text for each string would stack them in lines. */}
      {inTextRuns(children, text)}
    </CellRoot>
  )
}
