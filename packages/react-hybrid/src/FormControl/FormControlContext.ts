'use client'

import { createContext } from 'react'
import type { FormControlContextValue } from '@gild-ui/shared/props/FormControl'

export type { FormControlContextValue } from '@gild-ui/shared/props/FormControl'

/** The state of the field around a control: this package's own, which a `FormControl` of it provides. */
export const FormControlContext = createContext<FormControlContextValue | null>(null)
