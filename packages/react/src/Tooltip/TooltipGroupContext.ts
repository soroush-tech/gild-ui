'use client'

import { createContext, type SyntheticEvent } from 'react'
import type { TooltipGroupState as SharedTooltipGroupState } from '@gild-ui/shared/dom/tooltip'

// The group itself is `@gild-ui/shared`'s, written once for every platform; its names stay importable here.
export { createTooltipGroupState, getThemeTooltipGroup } from '@gild-ui/shared/dom/tooltip'

export type CloseTooltip = (event: Event | SyntheticEvent) => void

/** What the tooltips of a group share: the one that is open, and when one last closed. */
export type TooltipGroupState = SharedTooltipGroupState<Event | SyntheticEvent>

export const TooltipGroupContext = createContext<TooltipGroupState | null>(null)
