'use client'

import { createContext } from 'react'
import type { NavTreeContextValue } from '@gild-ui/shared/props/NavTree'

/** The colour of the `NavTree` around a `NavGroup` or a `NavLink`: this package's own, which a `NavTree` of it provides. */
export const NavTreeContext = createContext<NavTreeContextValue>({ color: 'primary' })
