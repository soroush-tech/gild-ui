import type { StyleTheme } from '@gild-ui/shared/theme/themes'

/**
 * The shadow of `elevation` as the platform draws one, from `theme.shadow`: what `theme.shadows[n]` is on
 * the web (`0 n 2n` in the shadow color) as the shadow props of iOS, and Android's own `elevation`. A
 * shadow is drawn around a view with a background, which Paper and AppBar have.
 */
export const nativeShadow = (theme: StyleTheme, elevation: number) =>
  elevation > 0
    ? {
        shadowColor: theme.shadow.color,
        shadowOffset: { width: 0, height: elevation },
        shadowOpacity: theme.shadow.opacity,
        shadowRadius: elevation,
        elevation,
      }
    : {}
