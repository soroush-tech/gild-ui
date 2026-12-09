'use client'

import { createContext } from 'react'
import type { ButtonGroupContextValue } from '@gild-ui/shared/props/ButtonGroup'

export type { ButtonGroupContextValue } from '@gild-ui/shared/props/ButtonGroup'

/**
 * The defaults a `ButtonGroup` gives the buttons in it (`variant`, `color`, `size`, `disabled`,
 * `fullWidth`); a button's own props win. This package's own: a button of `@gild-ui/react-hybrid` reads
 * only a group of this package.
 */
export const ButtonGroupContext = createContext<ButtonGroupContextValue>({})
