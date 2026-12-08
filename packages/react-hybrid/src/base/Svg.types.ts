import type { SVGProps } from 'react'
import type { Base } from './types'

/**
 * The props of `BaseSvg`: the attributes of an `svg` element of the web (`viewBox`, `fill`, `stroke`,
 * ...), with React's names, and `currentColor`.
 */
export interface BaseSvgProps extends Omit<SVGProps<SVGSVGElement>, 'style' | 'ref'> {
  /**
   * The colour `currentColor` is in the drawing on a phone, which inherits no colour. The web ignores it:
   * there the element's CSS `color` is.
   */
  currentColor?: string
}

/** The props of a shape of a drawing: the attributes of its element of the web, with React's names. */
export type BaseShapeProps<E extends SVGElement = SVGElement> = Omit<SVGProps<E>, 'style' | 'ref'>

/** The declared type of `BaseSvg`, on both platforms. */
export type BaseSvgComponent = Base<BaseSvgProps>

/** The declared type of each shape (`BasePath`, `BaseCircle`, ...), on both platforms. */
export type BaseShapeComponent<E extends SVGElement> = Base<BaseShapeProps<E>>
