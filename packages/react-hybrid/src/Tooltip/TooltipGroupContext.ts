'use client'

import { createContext, type SyntheticEvent } from 'react'
import type { TooltipGroupState as SharedTooltipGroupState } from '@gild-ui/shared/dom/tooltip'

/** What the tooltips of a group share: the one that is open, and when one last closed. */
export type TooltipGroupState = SharedTooltipGroupState<Event | SyntheticEvent>

/** The group of the tooltips inside a `TooltipGroup`; none outside one. */
export const TooltipGroupContext = createContext<TooltipGroupState | null>(null)
