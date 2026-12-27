import type { SurfaceRadiusOf } from './surfaceRadius.types'

/**
 * None on the web: a surface there cuts off its own content (its shadow is a `box-shadow`, which a clip
 * does not hide), so no view inside it needs its corners.
 */
export const surfaceRadiusOf: SurfaceRadiusOf = () => undefined
