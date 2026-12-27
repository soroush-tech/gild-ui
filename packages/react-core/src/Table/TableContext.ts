'use client'

import { createContext } from 'react'
import type { TableContextValue } from '@gild-ui/shared/props/Table'

export type { TableCellPadding, TableContextValue } from '@gild-ui/shared/props/Table'

export const TableContext = createContext<TableContextValue>({})
