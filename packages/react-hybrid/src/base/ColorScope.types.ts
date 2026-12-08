import type { ReactNode } from 'react'
import type { Base } from './types'

/** The props of `ColorScope`. */
export interface ColorScopeProps {
  /** The colour the content takes: a colour value (`theme.palette.primary.main`). None keeps the scope around it. */
  color?: string
  /** The content: its texts and icons take the colour unless they have one of their own. */
  children?: ReactNode
}

/** The declared type of `ColorScope`, on both platforms. */
export type ColorScopeComponent = Base<ColorScopeProps>
