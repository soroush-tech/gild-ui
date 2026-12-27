'use client'

import { useMemo, useState } from 'react'
import { tableSelectionOf } from '@gild-ui/shared/styles/TableControl'
import type { TableSelection } from '@gild-ui/shared/props/TableControl'

export type {
  TableSelection,
  TableSelectionAllProps,
  TableSelectionRowProps,
} from '@gild-ui/shared/props/TableControl'

/**
 * Key-based row selection that survives paging and re-sorting - selection is
 * stored as row identities, and the select-all/indeterminate state is computed
 * against the full `keys` list rather than the visible slice.
 *
 * ```tsx
 * const selection = useTableSelection(services.map((s) => s.service))
 * <Checkbox {...selection.all} aria-label="Select all" />
 * <Checkbox {...selection.row(row.service)} aria-label={`Select ${row.service}`} />
 * <TableRow isSelected={selection.isSelected(row.service)}>...</TableRow>
 * ```
 */
export function useTableSelection<K extends string | number>(
  keys: readonly K[],
  onChange?: (selected: K[]) => void
): TableSelection<K> {
  const [selected, setSelected] = useState<K[]>([])

  // Stable identity for inline key arrays across renders; JSON.stringify avoids
  // the delimiter collisions a plain join would produce (e.g. ['1','23'] vs ['12','3']).
  const keysKey = JSON.stringify(keys)

  return useMemo(
    () =>
      tableSelectionOf(keys, selected, (next) => {
        setSelected(next)
        onChange?.(next)
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keysKey stands in for the keys array identity
    [selected, keysKey, onChange]
  )
}
