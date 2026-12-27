'use client'

import { createContext } from 'react'
import type { ToggleButtonGroupContextValue } from '@gild-ui/shared/props/ToggleButtonGroup'

export type { ToggleButtonValue } from '@gild-ui/shared/props/ToggleButton'
export type { ToggleButtonGroupContextValue } from '@gild-ui/shared/props/ToggleButtonGroup'

export const ToggleButtonGroupContext = createContext<ToggleButtonGroupContextValue>({})
