'use client'

import { createContext } from 'react'
import type { ToggleButtonGroupContextValue } from '@gild-ui/shared/props/ToggleButtonGroup'

export type { ToggleButtonValue } from '@gild-ui/shared/props/ToggleButton'
export type { ToggleButtonGroupContextValue } from '@gild-ui/shared/props/ToggleButtonGroup'

/**
 * The selection a `ToggleButtonGroup` gives its buttons: its value, and what a button calls with its own
 * when it is pressed. This package's own: a toggle of `@gild-ui/react-hybrid` reads only a group of this
 * package.
 */
export const ToggleButtonGroupContext = createContext<ToggleButtonGroupContextValue>({})
