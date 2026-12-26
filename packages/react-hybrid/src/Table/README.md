# Table

A data table and its parts, written once for the web and a phone: `Table`, `TableHead`, `TableBody`,
`TableFooter`, `TableRow`, `TableCell`, `TableContainer`, `TableSortLabel`, `TablePagination`,
`TablePaginationActions`, `TableControl`, the contexts `TableContext` and `TableSectionContext`, and the
hooks `useTableSort`, `useTableSelection` and `useTablePagination`. Client component.

```tsx
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableControl,
  TableHead,
  TableRow,
  TableSortLabel,
  useTableSort,
} from '@gild-ui/react-hybrid/Table'

function Services({ rows }) {
  const sort = useTableSort(['name', 'latency'])
  return (
    <TableContainer>
      <Table hasStickyHeader maxHeight="320px">
        <TableHead>
          <TableRow>
            <TableCell sortDirection={sort.name.isActive ? sort.name.direction : undefined}>
              <TableSortLabel {...sort.name}>Service</TableSortLabel>
            </TableCell>
            <TableCell align="right">Latency</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableControl data={rows} sort={sort}>
            {(row) => (
              <TableRow key={row.name} isHoverable>
                <TableCell>{row.name}</TableCell>
                <TableCell align="right">{row.latency}</TableCell>
              </TableRow>
            )}
          </TableControl>
        </TableBody>
      </Table>
    </TableContainer>
  )
}
```

The props, slots and owner states of the web's
[Table](../../../react/src/Table/Table/README.md) and its parts
([TableCell](../../../react/src/Table/TableCell/README.md),
[TableRow](../../../react/src/Table/TableRow/README.md),
[TableSortLabel](../../../react/src/Table/TableSortLabel/README.md),
[TablePagination](../../../react/src/Table/TablePagination/README.md), the
[hooks](../../../react/src/Table/hooks/README.md), ...). On the web it is the same markup: `table`,
`thead`, `tbody`, `tfoot`, `tr`, `th` with its `scope`, `td`, `aria-sort` and `colspan`. The sort cycle,
the selection and the pages are the shared logic of `@gild-ui/shared`; `TableControl` and the hooks are
the web's own.

## On a phone

A phone has no table element and no table layout: the parts are views, with the roles of a table for
the screen reader.

- **Roles.** `Table` is a view with the role `table`, each section a `rowgroup`, `TableRow` a `row`, and
  `TableCell` a `columnheader` in a `TableHead` (a `rowheader` with `scope="row"`) and a `cell`
  elsewhere. `sortDirection` (the web's `aria-sort`) is the cell's value for the screen reader
  (`'ascending'` or `'descending'`).
- **Rows, not columns.** A row lays its cells side by side, and each cell takes an equal share of its
  row - a `colSpan` of `n` takes `n` shares - so the columns line up when the rows have the same cells.
  A column's own width is the `style` of its cells. `rowSpan` has no phone form.
- **Text.** A cell's text is drawn in its density's size, bold in a header (as the web's `th`), aligned
  by the cell's `align` or else the table's (`'left'` without either), in the cell's `color`, else the
  colour of its section, else the contrast colour of a selected row. `hasEllipsis` keeps it to one line,
  ending in an ellipsis. A cell's content is laid along its row by its alignment.
- **Borders.** The table is framed in `theme.border[borderColor]` (`'light'` by default), and each cell
  divides its row in the same colour, as the web's cascade does; `borderRadius` clips the corners.
- **Scrolling across.** `TableContainer` is a horizontal scroll view, with the platform's scrollbar. It
  measures its width, and the table in it is at least as wide; give the table a wider `minWidth` and it
  scrolls across.
- **A sticky header.** With `hasStickyHeader`, the sections of the table are in a vertical scroll view
  inside its frame that keeps the `TableHead` at its top while the rows scroll under it, its cells on
  `background.paper` as on the web. Give the table a bounded height (`maxHeight`): on the web the
  bounded `TableContainer` scrolls, on a phone the table's own sections do. There are no sticky columns.
- **Rows that take a press.** A phone has no hover: a `TableRow` given `onClick` is the platform's
  pressable, and `isHoverable` is its pressed look (the light shade of its colour). `isSelected` fills it
  with the dark shade, as on the web.
- **Sort labels.** `TableSortLabel` is a pressable with the role of a button, dimmed while pressed; its
  arrow is the size of the label's text, and turns and fades over 200 ms as the web's (by the motion
  driver). A phone has no hover or focus to reveal a hidden arrow: an
  inactive column's arrow stays hidden until it is active, unless `shouldHideSortIcon={false}` (on the
  label or the table) keeps it in view, dimmed.
- **Rows per page.** `TablePagination`'s choice is a [`NativeSelect`](../NativeSelect/README.md), which
  is `Select`'s list on a phone, named `'Rows per page'`.
- **Buttons.** `TablePaginationActions` is a row of this package's `PaginationItem`s, `compactSize`
  (`'sm'`) by default, off at the ends as on the web.
- **Changed from `@gild-ui/react-native`:** the rows-per-page choice opens a list of the options where
  the phone's was a button that moved to the next option on each press. A cell's typography props
  (`fontSize`, `fontWeight`, `letterSpacing`, ...) are drawn on the web alone: a phone's cell text takes
  its size, weight and alignment from the table and the cell's own props (`size`, `align`, `color`).
- **Changed from `@gild-ui/react`:** none in the markup. A `TableContainer` measures its width (a
  `ResizeObserver`) to hand it to the table on a phone; a `TableSortLabel` draws no outline at rest, its
  keyboard's ring aside, and an ascending arrow is turned by `0deg` where it had no turn: they look the
  same. A table's `borderColor` no longer writes the token itself as a CSS colour, which the browser
  dropped.
- `as` with a tag is a view on a phone (a component is rendered); `TableContainer` reads no `as` on
  either platform, a scroll view on both. The web's attributes of a table element (`scope`, `headers`,
  `abbr`, `colSpan`) are not passed to a phone's views; `className` and `data-*` but `data-testid` are
  accepted and ignored; `style` and `slotProps` take entries of `StyleSheet.create`.
