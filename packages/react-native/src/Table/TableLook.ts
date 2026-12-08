import { createContext } from 'react'
import type { TableAlign } from '@gild-ui/shared/props/Table'

// What a phone's table gives its parts beyond the web's `TableContext`: what the web's cascade gives
// them. A phone's views inherit no CSS, so the alignment and the border color of the table, the color
// of a section's or a selected row's text, and the width of a `TableContainer` are handed down here.

/** The alignment every cell of the table follows, and the color of its borders. */
export interface TableLook {
  align?: TableAlign
  borderColor: string
}

export const TableLookContext = createContext<TableLook | undefined>(undefined)

/** The color of the text of the cells inside a section or a row that sets one. */
export const TableToneContext = createContext<string | undefined>(undefined)

/** The width of the `TableContainer` around a table: the least width of the table. */
export const TableContainerWidthContext = createContext<number | undefined>(undefined)
