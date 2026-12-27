'use client'

import { useMemo, type ReactNode, type SyntheticEvent } from 'react'
import type { TooltipGroupOwnProps } from '@gild-ui/shared/props/Tooltip'
import {
  TooltipGroupContext,
  createTooltipGroupState,
} from '@gild-ui/react-core/Tooltip/TooltipGroupContext'

export interface TooltipGroupProps extends TooltipGroupOwnProps {
  children?: ReactNode
}

/**
 * Lets the tooltips inside it open at once, with no enter delay, when the pointer or the focus
 * moves to the next one just after another closed - a toolbar or a rail read from one icon to the
 * next. It renders nothing of its own. Tooltips outside a group are unchanged, a touch keeps its
 * own delay, and a tooltip whose `isOpen` the app controls is left alone: the group neither opens
 * nor closes it, and it does not start the window.
 */
export function TooltipGroup({ children, skipDelayDuration = 300 }: Readonly<TooltipGroupProps>) {
  const state = useMemo(
    () => createTooltipGroupState<Event | SyntheticEvent>(skipDelayDuration),
    [skipDelayDuration]
  )
  return <TooltipGroupContext.Provider value={state}>{children}</TooltipGroupContext.Provider>
}
