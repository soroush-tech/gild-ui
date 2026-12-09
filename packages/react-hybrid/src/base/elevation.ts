import type { SharedStyleObject, StyleTheme } from '../engine/styleEngine'

/**
 * The shadow of a surface raised `elevation` steps (0 to 24): on the web the `box-shadow` of
 * `theme.shadows[elevation]`; on a phone the platform's shadow from `theme.shadow`, iOS's shadow props
 * (`0 elevation`, a radius of `elevation`, in the shadow colour) and Android's `elevation`. `0` draws
 * none. A phone draws a shadow around a view with a background.
 */
export const elevationStyle = (theme: StyleTheme, elevation: number): SharedStyleObject => ({
  web: { boxShadow: theme.shadows[elevation] },
  native: elevation > 0 && {
    shadowColor: theme.shadow.color,
    shadowOffset: { width: 0, height: elevation },
    shadowOpacity: theme.shadow.opacity,
    shadowRadius: elevation,
    elevation,
  },
})
