import { useCallback } from 'react'
import type { ReactNode } from 'react'
import { derivedBy } from '@gild-ui/shared/theme/derivedTheme'
import { getEngine, ThemeProvider } from '@gild-ui/react-core/styleEngine'
import { darkTheme, type Theme } from '@gild-ui/shared/theme/themes'
import { createTheme, type ThemeLayout } from '@gild-ui/core/theme'
import { deepMerge } from '@gild-ui/core/utils'

export interface LayoutProviderProps {
  /**
   * The page's layout: `theme.layout`'s shape - `content`, `panels`, `bars` per breakpoint -
   * partial. A value holds from its breakpoint up, until the page sets it again. Keep it stable
   * (defined outside the component, or memoized): a new object re-derives the theme.
   */
  layout: ThemeLayout
  children: ReactNode
}

type Layer = Record<string, unknown>

// Mobile-first: a page value is carried into every later breakpoint until the page sets it
// again, so the theme's own later change of that field (the base theme's xl max width) does
// not replace it.
const pageLayout = (theme: Theme, layout: ThemeLayout): ThemeLayout => {
  const page = layout as Record<string, Layer | undefined>
  let carried: Layer = {}
  const merged: Record<string, Layer> = {}
  for (const key of Object.keys(theme.breakpoints)) {
    carried = deepMerge(carried, page[key] ?? {})
    if (Object.keys(carried).length > 0) merged[key] = carried
  }
  return merged as ThemeLayout
}

// One derived theme for each outer theme and layout object: the engine sees the same theme object
// on every render, on a server too.
const withLayout = derivedBy((theme: Theme, layout: ThemeLayout) =>
  createTheme(theme, { layout: pageLayout(theme, layout) })
)

/**
 * @description A page-level layout: everything inside sees `theme.layout` with the page's
 * values merged on top - `View`, `Flex` and `Grid` with `layout`, and `useTheme().layout`. It
 * derives the theme from the one around it and changes nothing else, so colours, light/dark
 * switching and every other token stay the app theme's. Nested providers stack.
 */
export function LayoutProvider({ layout, children }: Readonly<LayoutProviderProps>) {
  const derive = useCallback(
    (outer: Theme) => {
      // Without a ThemeProvider, the engine's theme is `{}` - build on the base theme the app
      // gave the engine (the default theme of `defineThemes`), which is the built-in one when it has none.
      const theme = 'breakpoints' in outer ? outer : (getEngine().givenTheme ?? darkTheme)
      return withLayout(theme, layout)
    },
    [layout]
  )
  return <ThemeProvider theme={derive}>{children}</ThemeProvider>
}
