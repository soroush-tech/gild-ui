import { h } from 'vue'
import { TableCell } from '../../Table/TableCell'
import { TableRow } from '../../Table/TableRow'

// The small tables the stories of the table family draw: rows of three cells, the last one a
// number aligned right. Built here once, out of the stories' nested slot functions.

type Props = Record<string, unknown> | null
type Cells = readonly [string, string, string | number]

/** A row of three cells, the last aligned right; every cell gets `cellProps`. */
export const threeCellRow = (
  rowProps: Props,
  [first, second, last]: Cells,
  cellProps: Props = null
) =>
  h(TableRow, rowProps, () => [
    h(TableCell, cellProps, () => first),
    h(TableCell, cellProps, () => second),
    h(TableCell, { align: 'right', ...cellProps }, () => last),
  ])

/** The three deployments the stories of the table's parts list. */
export const deployments = [
  { service: 'web', region: 'fra1', latency: 42 },
  { service: 'api', region: 'fra1', latency: 87 },
  { service: 'worker', region: 'iad1', latency: 213 },
]

/** The head row of the deployments: Service, Region, Latency. */
export const deploymentsHeadRow = (cellProps: Props = null) =>
  threeCellRow(null, ['Service', 'Region', 'Latency (ms)'], cellProps)

/** A row for each deployment, keyed by its service, with `rowProps` on every row. */
export const deploymentRows = (rowProps: Record<string, unknown>, cellProps: Props = null) =>
  deployments.map((row) =>
    threeCellRow(
      { key: row.service, ...rowProps },
      [row.service, row.region, row.latency],
      cellProps
    )
  )
