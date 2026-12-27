import { controlThumbShadow } from '@gild-ui/shared/styles/controlThumb'
import type { SharedStyleObject, StyleTheme } from '../engine/styleEngine'

/**
 * The shadow of a surface raised `elevation` steps (0 to 24): on the web the `box-shadow` of
 * `theme.shadows[elevation]`; on a phone the platform's shadow from `theme.shadow`, Android's
 * `elevation` and iOS's shadow props drawn to look like it. Android lights a raised view from above, so
 * its shadow falls about half the elevation below the view and spreads soft on every side: iOS is given
 * an offset of half the elevation (at least 1 point, so the first steps still read) and a radius of the
 * elevation, which blurs as far as the web's `2n`, in the same colour at the same opacity. `0` draws
 * none. A phone draws a shadow around a view with a background, and iOS none around a view that cuts
 * off its content (`overflow: 'hidden'`): a surface that clips does it in a view inside.
 */
export const elevationStyle = (theme: StyleTheme, elevation: number): SharedStyleObject => ({
  web: { boxShadow: theme.shadows[elevation] },
  native: elevation > 0 && {
    shadowColor: theme.shadow.color,
    shadowOffset: { width: 0, height: Math.max(1, elevation / 2) },
    shadowOpacity: theme.shadow.opacity,
    shadowRadius: elevation,
    elevation,
  },
})

/**
 * The shadow of a control's thumb - a Switch's, a RangeInput's: on the web three layers of
 * `theme.shadow.color` (`controlThumbShadow`), on a phone the first elevation. A phone draws it around a
 * thumb that does not cut off its content.
 */
export const controlThumbShadowStyle = (theme: StyleTheme): SharedStyleObject => ({
  web: { boxShadow: controlThumbShadow(theme) },
  native: elevationStyle(theme, 1).native,
})
