'use client'

import { createContext } from 'react'
import type { FormControlContextValue } from '@gild-ui/shared/props/FormControl'

export type { FormControlContextValue } from '@gild-ui/shared/props/FormControl'

export const FormControlContext = createContext<FormControlContextValue | null>(null)
