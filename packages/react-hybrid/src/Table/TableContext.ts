'use client'

import { createContext } from 'react'
import type { TableContextValue, TableSection } from '@gild-ui/shared/props/Table'

export type { TableCellPadding, TableContextValue, TableSection } from '@gild-ui/shared/props/Table'

/** The cell config a `Table` gives its cells: density, padding, a sticky header, the sort icons, the ellipsis and the rows' color. */
export const TableContext = createContext<TableContextValue>({})

/** The section a cell sits in (`head`, `body`, `footer`), which makes it a header cell or a cell. */
export const TableSectionContext = createContext<TableSection | undefined>(undefined)
