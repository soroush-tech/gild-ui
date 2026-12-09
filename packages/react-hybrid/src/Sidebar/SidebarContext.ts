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

/**
 * The state of the `Sidebar` around a `SidebarItem`: whether its labels show, the edge it hugs, its
 * items' variant and layout, and its panel (`panelId`, the name of the place its items render their
 * content into, and `setPanelLabel`). This package's own, which a `Sidebar` of it provides.
 */
export const SidebarContext = createContext<SidebarContextValue>(sidebarContextDefault)
