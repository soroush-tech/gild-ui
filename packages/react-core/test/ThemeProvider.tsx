import type { ReactNode } from 'react'
import { darkTheme, type Theme } from '@gild-ui/shared/theme/themes'
import { ThemeProvider as EngineThemeProvider } from '#src/styleEngine'

/**
 * The provider of these tests: the engine's own, with the dark theme by default, as the provider of
 * each platform package gives it to its components.
 */
export const ThemeProvider = ({
  theme = darkTheme,
  children,
}: {
  theme?: Theme
  children?: ReactNode
}) => <EngineThemeProvider theme={theme}>{children}</EngineThemeProvider>
