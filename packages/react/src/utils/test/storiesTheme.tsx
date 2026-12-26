import { useMemo, type ReactNode } from 'react'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import type { ThemeComponents } from '@gild-ui/shared/theme/themes'
import { ThemeProvider } from '#src/theme/ThemeProvider'

/**
 * The theme of the page with `components` of a story's own: a customization shown in the theme the
 * toolbar picked, on the background it is drawn on - never one theme's text on the other's page.
 */
export function WithComponents({
  components,
  children,
}: Readonly<{ components: ThemeComponents; children: ReactNode }>) {
  const theme = useTheme()
  const customized = useMemo(() => ({ ...theme, components }), [theme, components])
  return <ThemeProvider theme={customized}>{children}</ThemeProvider>
}
