import type { ThemeComponents } from '@gild-ui/shared/theme/themes'
import { useTheme } from '../engine/styleEngine'

type DefaultPropsOf<N extends keyof ThemeComponents> = Partial<
  NonNullable<NonNullable<ThemeComponents[N]>['$owner']>
>

/**
 * The theme-contributed default prop values for a component
 * (`theme.components[name].defaultProps`), or an empty object.
 *
 * Components apply it as one step of the default-resolution chain:
 * explicit prop -> group context -> `useDefaultProps` -> `theme.defaults.*` -> literal fallback.
 */
export function useDefaultProps<N extends keyof ThemeComponents>(name: N): DefaultPropsOf<N> {
  const theme = useTheme()
  // `N` is `never` until a library or the app adds components, which no indexing accepts.
  const components = theme.components as Partial<Record<N, { defaultProps?: object }>> | undefined
  return (components?.[name]?.defaultProps ?? {}) as DefaultPropsOf<N>
}
