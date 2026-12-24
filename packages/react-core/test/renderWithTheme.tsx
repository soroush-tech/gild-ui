import type { ReactNode } from 'react'
import { render, type RenderOptions, type RenderResult } from '@testing-library/react'
import { ThemeProvider } from './ThemeProvider'

// Render helper for component tests - wraps the UI in the provider of the tests.
export const renderWithTheme = (ui: ReactNode, options?: RenderOptions): RenderResult =>
  render(ui, { wrapper: ThemeProvider, ...options })
