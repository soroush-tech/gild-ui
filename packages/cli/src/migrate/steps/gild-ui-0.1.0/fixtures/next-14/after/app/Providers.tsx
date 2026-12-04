'use client'

import { ThemeProvider } from '@gild-ui/react/ThemeProvider'
import type { ReactNode } from 'react'
import { themes } from './theme'

export function Providers({ children }: { children: ReactNode }) {
  return <ThemeProvider theme={themes.light}>{children}</ThemeProvider>
}
