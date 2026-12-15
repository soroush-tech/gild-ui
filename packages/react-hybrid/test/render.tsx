import { render, type RenderResult } from '@testing-library/react'
import type { ReactNode } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { ThemeProvider } from '../src/ThemeProvider'
import type { Theme } from '@gild-ui/shared/theme/themes'

/** Renders `ui` under a provider of `theme` (the built-in dark theme by default), on either platform. */
export const renderThemed = (ui: ReactNode, theme: Theme = darkTheme): RenderResult =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)
