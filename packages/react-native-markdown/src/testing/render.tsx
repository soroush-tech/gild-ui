import type { ReactNode } from 'react'
import { render } from '@testing-library/react'
import { darkTheme, createTheme, defineThemes } from '@gild-ui/core/theme'
import type { ThemeComponents } from '@gild-ui/react-native'
import { ThemeProvider } from '@gild-ui/react-native/ThemeProvider'
import type { useTheme } from '@gild-ui/react-native/useTheme'
import { syntaxDark, syntaxLight } from '../CodeBlock'

/** The theme a page of markdown needs: the base theme and the syntax colours of `CodeBlock`. */
export const theme = createTheme(darkTheme, { syntax: syntaxLight })

/**
 * `theme` typed as the binding for phones hands it to a component, each length a number. The parts a
 * test reads (colours, `fontSizes`, `lineHeights`) are the same in both; only the lengths the binding
 * converts differ, which no test of the renderer reads.
 */
export const phoneTheme = theme as unknown as ReturnType<typeof useTheme>

/** The same with the dark syntax colours. */
export const darkSyntax = createTheme(darkTheme, { syntax: syntaxDark })

/** The theme with the `theme.components` given: the way an app writes them, with `defineThemes`. */
export const withComponents = (components: ThemeComponents) =>
  defineThemes({ theme }, components).theme

/** Renders `ui` under a `ThemeProvider` of `withTheme`. */
export const renderThemed = (ui: ReactNode, withTheme = theme) =>
  render(<ThemeProvider theme={withTheme}>{ui}</ThemeProvider>)
