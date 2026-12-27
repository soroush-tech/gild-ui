import type { StyleTheme } from '@gild-ui/shared/theme/themes'

/**
 * The shadow of `elevation` as the platform draws one, from `theme.shadow`: Android's own `elevation`,
 * and iOS's shadow props drawn to look like it. Android lights a raised view from above, so its shadow
 * falls about half the elevation below the view and spreads soft on every side; iOS is given that: an
 * offset of half the elevation (at least 1 point, so the first steps still read), and a radius of the
 * elevation, which blurs as far as the `2n` of the web's `theme.shadows[n]` (`0 n 2n`), in the same
 * colour at the same opacity. An offset of the whole elevation, as the web's, drew a shadow on iOS that
 * hung below the view and showed nothing above it, where Android's shows a little all round. A shadow
 * is drawn around a view with a background, which Paper and AppBar have; a view that cuts off its
 * content (`overflow: 'hidden'`) draws none on iOS, so a surface that clips does it in a view inside.
 */
export const nativeShadow = (theme: StyleTheme, elevation: number) =>
  elevation > 0
    ? {
        shadowColor: theme.shadow.color,
        shadowOffset: { width: 0, height: Math.max(1, elevation / 2) },
        shadowOpacity: theme.shadow.opacity,
        shadowRadius: elevation,
        elevation,
      }
    : {}

/**
 * The shadow of a control's thumb - a Switch's, a RangeInput's: the first elevation, round a thumb that
 * does not cut off its content (iOS draws none round a view that clips).
 */
export const controlThumbShadow = (theme: StyleTheme) => nativeShadow(theme, 1)
