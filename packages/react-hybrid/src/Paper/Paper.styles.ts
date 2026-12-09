import type { CSSProperties } from 'react'
import type { PaperElevation } from '@gild-ui/shared/props/Paper'
import { elevationStyle } from '../base/elevation'
import type { SharedStyleFunction, StyleTheme } from '../engine/styleEngine'

// Its border (`borderColor`, `borderWidth`, `borderStyle`) is read by the style props of View, against the
// theme, after these.

/** What the styles of the root read. */
export interface PaperStyleProps {
  elevation?: PaperElevation
  transition?: CSSProperties['transition']
}

type PaperStyle = SharedStyleFunction<StyleTheme, PaperStyleProps>

/** The shadow of its elevation: a `box-shadow` on the web, the platform's shadow on a phone. */
const elevation: PaperStyle = ({ theme, elevation: steps = 1 }) => elevationStyle(theme, steps)

/** Its transition: CSS on the web, the motion driver on a phone. */
const transition: PaperStyle = ({ transition: given }) =>
  given === undefined ? null : { transition: given }

/** The styles of the root, in the order they are written. */
export const paperStyles = [elevation, transition] as const
