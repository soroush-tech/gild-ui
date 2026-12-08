'use client'

import { createContext } from 'react'
import { sidebarContextDefault } from '@gild-ui/shared/styles/Sidebar'
import type { SidebarContextValue } from '@gild-ui/shared/props/Sidebar'

export type {
  SidebarAnchor,
  SidebarContextValue,
  SidebarItemVariant,
  SidebarLayout,
} from '@gild-ui/shared/props/Sidebar'

export const SidebarContext = createContext<SidebarContextValue>(sidebarContextDefault)
