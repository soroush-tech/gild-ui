'use client'

import { useMemo, type ReactNode, type SyntheticEvent } from 'react'
import { createTooltipGroupState } from '@gild-ui/shared/dom/tooltip'
import type { TooltipGroupOwnProps } from '@gild-ui/shared/props/Tooltip'
import { TooltipGroupContext } from './TooltipGroupContext'

/** The props of `TooltipGroup`: `@gild-ui/react`'s, which its web file declares. */
export interface TooltipGroupProps extends TooltipGroupOwnProps {
  children?: ReactNode
}

/**
 * Lets the tooltips inside it open at once, with no enter delay, when the next one is asked for just
 * after another closed, and closes the one still showing. It renders nothing of its own. A tooltip
 * whose `isOpen` the app controls is left alone. Its props are `@gild-ui/react`'s.
 */
export function TooltipGroup({ children, skipDelayDuration = 300 }: Readonly<TooltipGroupProps>) {
  const state = useMemo(
    () => createTooltipGroupState<Event | SyntheticEvent>(skipDelayDuration),
    [skipDelayDuration]
  )
  return <TooltipGroupContext.Provider value={state}>{children}</TooltipGroupContext.Provider>
}
