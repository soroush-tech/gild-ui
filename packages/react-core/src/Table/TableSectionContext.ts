'use client'

import { createContext } from 'react'
import type { TableSection } from '@gild-ui/shared/props/Table'

export type { TableSection } from '@gild-ui/shared/props/Table'

export const TableSectionContext = createContext<TableSection | undefined>(undefined)
