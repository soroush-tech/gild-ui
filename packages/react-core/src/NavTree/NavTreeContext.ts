'use client'

import { createContext } from 'react'
import type { NavTreeContextValue } from '@gild-ui/shared/props/NavTree'

export type { NavTreeContextValue } from '@gild-ui/shared/props/NavTree'

export const NavTreeContext = createContext<NavTreeContextValue>({ color: 'primary' })
