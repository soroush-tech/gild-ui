'use client'

import { createContext, useContext } from 'react'
import type { FabMenuContextValue as SharedContextValue } from '@gild-ui/shared/props/FabMenu'

/** How the menu is asked to close: whether the focus goes back to the trigger (an action chosen, Escape). */
export interface FabMenuCloseOptions {
  returnFocus?: boolean
}

/** What a `FabMenuItem` reads from the `FabMenu` it sits in. */
export interface FabMenuContextValue extends Omit<SharedContextValue, 'close'> {
  /** Asks the menu to close, telling `onClose` of the event. */
  close: (event: unknown, options?: FabMenuCloseOptions) => void
  /**
   * Keeps the element of the action at `place` (what its `ref` holds), or `null` for one the keys pass
   * over (disabled, or gone): the keys walk the actions through these, as they are drawn.
   */
  register: (place: number, node: unknown) => void
}

export const FabMenuContext = createContext<FabMenuContextValue | null>(null)

/** The place of an action among the menu's, which the menu gives each. */
export const FabMenuPlaceContext = createContext(0)

/** The menu a part sits in: a part with none is a mistake, so it says so. */
export function useFabMenu(part: string): FabMenuContextValue {
  const menu = useContext(FabMenuContext)
  if (!menu) throw new Error(`A ${part} must be inside a FabMenu.`)
  return menu
}
