'use client'

import { createContext } from 'react'
import type { TableAlign } from '@gild-ui/shared/props/Table'

// What a phone's table gives its parts beyond `TableContext`: what the web's cascade gives them. A
// phone's views inherit no CSS, so the alignment and the border colour of the table, and the width of a
// `TableContainer`, are handed down here; both platforms provide them, a phone's styles read them.

/** The alignment every cell of the table follows, and the colour of its borders. */
export interface TableLook {
  align?: TableAlign
  borderColor?: string
}

export const TableLookContext = createContext<TableLook | undefined>(undefined)

/** The width of the `TableContainer` around a table: the least width of the table on a phone. */
export const TableContainerWidthContext = createContext<number | undefined>(undefined)
