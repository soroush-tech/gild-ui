import type { Theme } from '../theme/register'
import { themeDefault } from '../theme/themeDefault'

/** The corner radius of a surface: the one asked for, else `theme.defaults.surfaceRadius`, else square. */
export const getSurfaceRadius = (
  theme: Pick<Theme, 'radii' | 'defaults'>,
  borderRadius?: keyof Theme['radii']
) => theme.radii[borderRadius ?? themeDefault(theme, 'surfaceRadius', 'sq')]
