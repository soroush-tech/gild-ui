'use client'

import { useMemo, useState } from 'react'
import { initialTableSortDirections, tableSortMap } from '@gild-ui/shared/styles/TableControl'
import type { TableSortMap } from '@gild-ui/shared/props/TableControl'
import type { TableSortLabelDirection } from '@gild-ui/shared/props/TableSortLabel'

export type { TableSortEntry, TableSortMap } from '@gild-ui/shared/props/TableControl'

/**
 * Column-keyed sort state for sortable tables. Each column remembers its own
 * direction (initially `'asc'`); clicking a column activates it AND flips its
 * stored direction - so the first click on a column sorts `'desc'`.
 * `keys` is read once on mount.
 *
 * ```tsx
 * const sort = useTableSort(['name', 'latency'])
 * <TableSortLabel {...sort.name}>Service</TableSortLabel>
 * <TableControl data={rows} sort={sort}>{(row) => ...}</TableControl>
 * ```
 */
export function useTableSort<K extends string>(
  keys: readonly K[],
  onChange?: (key: K, direction: TableSortLabelDirection) => void
): TableSortMap<K> {
  const [activeKey, setActiveKey] = useState<K | null>(null)
  const [directions, setDirections] = useState(() => initialTableSortDirections(keys))

  return useMemo(
    () =>
      tableSortMap(directions, activeKey, (key, direction) => {
        setActiveKey(key)
        setDirections({ ...directions, [key]: direction })
        onChange?.(key, direction)
      }),
    [activeKey, directions, onChange]
  )
}
