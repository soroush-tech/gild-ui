import type { SurfaceRadiusOf } from './surfaceRadius.types'

/**
 * The corner radius a phone's style gives a surface - an object, or a list of them, the last number
 * written winning - for the view inside it that cuts its content off: iOS draws no shadow outside a view
 * that clips, so a surface with a shadow leaves the clip to a view inside it, at its corners. A
 * percentage is no number of points to cut off to, and is passed over.
 */
export const surfaceRadiusOf: SurfaceRadiusOf = (style) => {
  if (Array.isArray(style))
    return style.reduce<number | undefined>(
      (found, item) => surfaceRadiusOf(item) ?? found,
      undefined
    )
  if (typeof style === 'object' && style !== null && 'borderRadius' in style)
    return typeof style.borderRadius === 'number' ? style.borderRadius : undefined
  return undefined
}
