# Table

A data table, as in `@gild-ui/react`: `Table` (a framed `<table>` that gives its cells their density, padding, ellipsis, sticky header, sort icons and row color through `TableContext`), its sections `TableHead`, `TableBody` and `TableFooter`, `TableRow`, `TableCell` (a `th` with `scope="col"` in a head, a `td` elsewhere, with `aria-sort`), `TableSortLabel`, `TablePagination` with its `TablePaginationActions`, the scroll wrapper `TableContainer`, and the data side: `TableControl` and the composables `useTableSort`, `useTableSelection` and `useTablePagination`.

```vue
<script setup lang="ts">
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
} from '@gild-ui/vue/Table'

const services = [
  { name: 'api', latency: 120 },
  { name: 'auth', latency: 80 },
]
const sort = useTableSort(['name', 'latency'])
const pagination = useTablePagination({ defaultRowsPerPage: 10 })
</script>

<template>
  <TableContainer>
    <Table size="sm" has-sticky-header>
      <TableHead>
        <TableRow>
          <TableCell :sort-direction="sort.name.isActive ? sort.name.direction : undefined">
            <TableSortLabel v-bind="sort.name">Service</TableSortLabel>
          </TableCell>
          <TableCell align="right">
            <TableSortLabel v-bind="sort.latency">Latency</TableSortLabel>
          </TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableControl :data="services" :sort="sort" :pagination="pagination" v-slot="{ row }">
          <TableRow :key="row.name" is-hoverable>
            <TableCell>{{ row.name }}</TableCell>
            <TableCell align="right">{{ row.latency }}</TableCell>
          </TableRow>
        </TableControl>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TablePagination :count="services.length" v-bind="pagination" />
        </TableRow>
      </TableFooter>
    </Table>
  </TableContainer>
</template>
```

Same props, slots (`TableSortLabel`: `root`, `icon`; every other part: `root`) and owner states as the [web's](../../../react/src/Table/Table/README.md); the markup is the web's for the same props.

## Vue

- The content of each part is its default slot. `TableContext` (the table's config) and `TableSectionContext` (the section of a cell) are injection keys: `Table` provides a computed ref of `{ size, cellPadding, hasStickyHeader, shouldHideSortIcon, hasEllipsis, color }`, each section its name. A cell's, row's or label's own props win.
- The flags (`hasStickyHeader`, `shouldHideSortIcon`, `hasEllipsis`, `isHoverable`, `isSelected`, `isActive`, `disabled`, `shouldShowFirstButton`, `shouldShowLastButton`) are booleans: `<Table has-sticky-header>` is `true`.
- The style props (`m`, `p`, `width`, `borderRadius`, `fontWeight`, ...) are attributes, written in camelCase, as on every component of this package.
- `TablePagination` is controlled: `v-model:page` and `v-model:rowsPerPage` (`update:page`, `update:rowsPerPage`), or the `pageChange` and `rowsPerPageChange` emits, as the web's `onPageChange` and `onRowsPerPageChange` are called. Its `rowsPerPageLabel` (a node of the web) is a slot of that name; `displayedRowsLabel` is a prop, a function of `{ from, to, count, page }` that returns a Vue node (a string will do). Its span is `colspan` (`1000` by default, every column of the row).
- `TablePaginationActions` emits `pageChange` and `update:page` with the target page; its `getItemAriaLabel` is a prop, as on the web.
- `TableSortLabel` takes the props of its icon in `iconProps`, in Vue's form, and its listeners (`@click`) on the button.
- `TableControl` draws each visible row with its default slot, given `{ row, index }` (the web's function child); it renders no element of its own. It is typed with `unknown` rows: a `sortFunction` reads the rows it is given.
- The composables return a computed ref of what the web's hooks return, so it binds in one go in a template: `v-bind="sort.name"` on a `TableSortLabel`, `v-bind="pagination"` on a `TablePagination`, `v-bind="selection.all"` and `v-bind="selection.row(key)"` on a `Checkbox`. `useTableSelection` takes its keys as a value, a ref or a getter. Call them in `setup`.
- The template ref is the component; `$el` is its element (`TableControl` has none of its own).
