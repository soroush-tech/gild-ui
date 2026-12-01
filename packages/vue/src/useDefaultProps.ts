import { computed, type ComputedRef } from 'vue'
import { useTheme } from '@umber-style/vue'
import type { ThemeComponents } from '../../react/src/theme/themes'

type DefaultPropsOf<N extends keyof ThemeComponents> = Partial<
  NonNullable<NonNullable<ThemeComponents[N]>['$owner']>
>

/**
 * The theme-contributed default prop values for a component
 * (`theme.components[name].defaultProps`), or an empty object, reactive. Call it in `setup`.
 *
 * Components apply it as one step of the default-resolution chain:
 * explicit prop -> `useDefaultProps` -> `theme.defaults.*` -> literal fallback.
 */
export function useDefaultProps<N extends keyof ThemeComponents>(
  name: N
): ComputedRef<DefaultPropsOf<N>> {
  const theme = useTheme()
  // `N` is `never` until a library or the app adds components, which no indexing accepts: the theme's
  // `components` is read by a name here.
  return computed(() => Reflect.get(theme.value, 'components')?.[name]?.defaultProps ?? {})
}
