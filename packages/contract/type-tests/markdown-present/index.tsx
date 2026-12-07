// With any markdown entry imported, its slots and keys are typed - one block, loaded by every entry.
// The keys are added to the core's shape through `@gild-ui/core/internal`, an entry an app never
// names: they reach `Theme` (no themes are registered here), `baseTheme` and what `createTheme` builds.
import '@gild-ui/react-markdown/Preview'
import type { ThemeComponents } from '@gild-ui/react'
import { useTheme } from '@gild-ui/react/useTheme'
import { baseTheme, createTheme, darkTheme, type Theme } from '@gild-ui/core/theme'

export const components = {
  MarkdownEditor: { styleOverrides: { root: { padding: 8 } } },
  CodeBlock: { styleOverrides: { surface: { borderRadius: 4 } } },
} satisfies ThemeComponents

export const Screen = () => {
  const theme = useTheme()
  const keyword: string | undefined = theme.syntax?.keyword
  return <>{keyword}</>
}

export const base: string | undefined = baseTheme.syntax?.keyword
export const lineColor: Theme['mermaid'] = { lineColor: '#F8B229' }
const withMermaid = createTheme(darkTheme, { mermaid: { primaryColor: '#BB2528' } })
export const primaryColor: string | undefined = withMermaid.mermaid.primaryColor
