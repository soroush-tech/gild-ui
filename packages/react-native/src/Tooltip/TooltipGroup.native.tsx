import { useMemo, type ReactNode, type SyntheticEvent } from 'react'
import { createTooltipGroupState } from '@gild-ui/shared/dom/tooltip'
import type { TooltipGroupOwnProps } from '@gild-ui/shared/props/Tooltip'
import { TooltipGroupContext } from '@gild-ui/react-core/Tooltip/TooltipGroupContext'

export interface TooltipGroupProps extends TooltipGroupOwnProps {
  children?: ReactNode
}

/**
 * @description Lets the tooltips inside it open at once when the next is pressed just after another
 * closed, and closes the one still showing as the next opens. It renders nothing of its own.
 */
export function TooltipGroup({ children, skipDelayDuration = 300 }: Readonly<TooltipGroupProps>) {
  const state = useMemo(
    () => createTooltipGroupState<Event | SyntheticEvent>(skipDelayDuration),
    [skipDelayDuration]
  )
  return <TooltipGroupContext.Provider value={state}>{children}</TooltipGroupContext.Provider>
}
