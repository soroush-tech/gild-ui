'use client'

import { ThemeProvider } from '@soroush.tech/design-system/theme'
import type { ReactNode } from 'react'
import { themes } from './theme'

export function Providers({ children }: { children: ReactNode }) {
  return <ThemeProvider theme={themes.light}>{children}</ThemeProvider>
}
