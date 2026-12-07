// Without a markdown entry the theme has no `syntax` key: not on `useTheme()`, `Theme` or `baseTheme`.
import { useTheme } from '@gild-ui/react/useTheme'
import { baseTheme, type Theme } from '@gild-ui/core/theme'

export const Screen = () => {
  // @ts-expect-error -- 'syntax' is added by the markdown package, which this program does not import
  const syntax = useTheme().syntax
  return <>{syntax}</>
}

// @ts-expect-error -- 'syntax' is added by the markdown package, which this program does not import
export const base = baseTheme.syntax
// @ts-expect-error -- 'syntax' is added by the markdown package, which this program does not import
export type Syntax = Theme['syntax']
