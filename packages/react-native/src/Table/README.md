# Table

A data table, as in `@gild-ui/react`: `Table`, its sections `TableHead`, `TableBody` and `TableFooter`, `TableRow`, `TableCell`, `TableSortLabel`, `TablePagination` with its `TablePaginationActions`, the scroll wrapper `TableContainer`, and the data side - `TableControl` and the hooks `useTableSort`, `useTableSelection` and `useTablePagination` - with the same props, theme slots and context (`TableContext`, `TableSectionContext`). **Client component.**

```tsx
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableControl,
  TableFooter,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  useTablePagination,
  useTableSort,
} from '@gild-ui/react-native/Table'

const sort = useTableSort(['name', 'latency'])
const pagination = useTablePagination({ defaultRowsPerPage: 10 })

;<TableContainer>
  <Table minWidth={480} maxHeight={400} hasStickyHeader>
    <TableHead>
      <TableRow>
        <TableCell>
          <TableSortLabel {...sort.name}>Service</TableSortLabel>
        </TableCell>
        <TableCell align="right">
          <TableSortLabel {...sort.latency}>Latency</TableSortLabel>
        </TableCell>
      </TableRow>
    </TableHead>
    <TableBody>
      <TableControl data={services} sort={sort} pagination={pagination}>
        {(row) => (
          <TableRow key={row.name}>
            <TableCell>{row.name}</TableCell>
            <TableCell align="right">{row.latency}</TableCell>
          </TableRow>
        )}
      </TableControl>
    </TableBody>
    <TableFooter>
      <TableRow>
        <TablePagination count={services.length} {...pagination} />
      </TableRow>
    </TableFooter>
  </Table>
</TableContainer>
```

The parts are this package's own implementations of the same props; `TableControl`, the hooks and the two contexts are the web's (they draw nothing of their own), and the paging maths, the sort cycle and the selection are the web's too.

## React Native

A phone has no table element and no table layout: the parts are views, with the roles of a table for the screen reader.

- **Roles.** `Table` is a view with the role `table`, each section a `rowgroup`, `TableRow` a `row`, and `TableCell` a `columnheader` in a `TableHead` (a `rowheader` with `scope="row"`) and a `cell` elsewhere. `sortDirection` (the web's `aria-sort`) is the cell's value for the screen reader (`'ascending'` or `'descending'`).
- **Rows, not columns.** A row lays its cells side by side, and each cell takes an equal share of its row - a `colSpan` of `n` takes `n` shares - so the columns line up when the rows have the same cells. A column's own width is the `style` of its cells (`width`, `flex`). `rowSpan` has no phone form.
- **Text.** A cell's text (a string or a number among its children) is drawn in a text of its density's size, bold in a header (as the web's `th`), aligned by the cell's `align` or else the table's (`'left'` without either), in the cell's `color`, else the color of its section, else the contrast color of a selected row; the typography props (`fontWeight`, `letterSpacing`, ...) go to that text. Any other child is drawn as it is. `hasEllipsis` keeps the text to one line, ending in an ellipsis.
- **Borders.** The table is framed in `theme.border[borderColor]` (`'light'` by default), and each cell divides its row in the same color, as the web's cascade does; `borderRadius` clips the corners.
- **Scrolling across.** `TableContainer` is a horizontal scroll view, with the platform's scrollbar. The table in it is at least as wide as the container; give the table a `minWidth` wider than the screen and it scrolls across.
- **A sticky header.** With `hasStickyHeader`, the sections of the table are in a vertical scroll view that keeps the `TableHead` at its top while the rows scroll under it (`stickyHeaderIndices`), its cells on `background.paper` as on the web. Give the table (or what holds it) a bounded height, such as `maxHeight`. There are no sticky columns, on a phone or on the web.
- **Rows that take a press.** A phone has no hover: a `TableRow` given `onClick` is a pressable, and `isHoverable` is its pressed look (the light shade of its color). `isSelected` fills it with the dark shade, as on the web.
- **Sort labels.** `TableSortLabel` is a pressable with the role of a button; its label is bold in a head, and its arrow is the size of the label's text. A phone has no hover or focus to reveal a hidden arrow: an inactive column's arrow stays hidden until it is active, unless `shouldHideSortIcon={false}` (on the label or the table) keeps it in view, dimmed.
- **Rows per page.** A phone has no `<select>` (see [`NativeSelect`](../NativeSelect/README.md)): `TablePagination`'s choice of rows per page is a pressable named `'Rows per page'` that shows the current size (its value for the screen reader) and moves to the next of `rowsPerPageOptions` on each press, from the last back to the first, calling `onRowsPerPageChange`. With fewer than two options it is hidden, as on the web.
- **Buttons.** `TablePaginationActions` is a row of this package's `PaginationItem`s, `compactSize` (`'sm'`) by default, off at the ends as on the web.
- `as` is accepted and not used (a phone has one kind of view), and so are the web's attributes of a table element (`scope`, `headers`, `abbr`) beyond what is written above; `className` and `data-*` but `data-testid` are accepted and ignored.
