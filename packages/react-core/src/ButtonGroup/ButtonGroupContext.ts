'use client'

import { createContext } from 'react'
import type { ButtonGroupContextValue } from '@gild-ui/shared/props/ButtonGroup'

export type { ButtonGroupContextValue } from '@gild-ui/shared/props/ButtonGroup'

export const ButtonGroupContext = createContext<ButtonGroupContextValue>({})
