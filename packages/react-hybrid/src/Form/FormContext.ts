'use client'

import { createContext } from 'react'
import type { FormContextValue } from '@gild-ui/shared/props/Form'

export type { FormContextValue } from '@gild-ui/shared/props/Form'

/**
 * The defaults a `Form` gives every field in it, the lowest priority of the chain (a `FormControl` and a
 * field's own props win). This package's own: a field of `@gild-ui/react-hybrid` reads only a `Form` of
 * this package.
 */
export const FormContext = createContext<FormContextValue>({})
