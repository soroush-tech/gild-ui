'use client'

import { createContext, useContext, type SyntheticEvent } from 'react'
import type { FabMenuContextValue as SharedContextValue } from '@gild-ui/shared/props/FabMenu'

/** What a `FabMenuItem` reads from the `FabMenu` it sits in. */
export type FabMenuContextValue = SharedContextValue<SyntheticEvent | Event>

export const FabMenuContext = createContext<FabMenuContextValue | null>(null)

/** The menu a part sits in - a part with none is a mistake, so it says so. */
export function useFabMenu(part: string): FabMenuContextValue {
  const menu = useContext(FabMenuContext)
  if (!menu) throw new Error(`A ${part} must be inside a FabMenu.`)
  return menu
}
