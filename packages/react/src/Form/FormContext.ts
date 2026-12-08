'use client'

import { createContext } from 'react'
import type { FormContextValue } from '@gild-ui/shared/props/Form'

export type { FormContextValue } from '@gild-ui/shared/props/Form'

export const FormContext = createContext<FormContextValue>({})
