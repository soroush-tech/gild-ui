import type { ReactNode } from 'react'
import type { Theme } from '@gild-ui/shared/theme/themes'
import type { Base } from './types'

// The declaration of the seam that gives the texts inside a frame its type: its web file and its
// `.native` file are both annotated with these types.

/** The type a frame gives the texts inside it, as keys of the theme's scales. */
export interface TextScopeFont {
  /** A step of `theme.fontSizes`. */
  fontSize?: number
  /** A key of `theme.lineHeights`: a ratio of the text's own size, as the web's unitless line height. */
  lineHeight?: keyof Theme['lineHeights']
  /** A key of `theme.fonts`. */
  fontFamily?: keyof Theme['fonts']
  /** A key of `theme.fontWeights`. */
  fontWeight?: keyof Theme['fontWeights']
  /** A key of `theme.letterSpacings`. */
  letterSpacing?: keyof Theme['letterSpacings']
}

/** How the texts inside a frame are laid: their alignment, and the most lines each shows. */
export interface TextScopeLayout {
  /** The alignment of the lines of each text: the web's inherited `text-align`. */
  textAlign?: 'left' | 'center' | 'right' | 'justify'
  /** The most lines each text shows, the rest ending in an ellipsis, on a phone; the web's frame clips its own (`text-overflow`). */
  lines?: number
}

/** The props of `TextScope`. */
export interface TextScopeProps extends TextScopeFont, TextScopeLayout {
  /** The colour the texts take: a colour value, as `ColorScope`'s. None keeps the scope around it. */
  color?: string
  /** The content: its texts take the colour and the type unless they have their own. */
  children?: ReactNode
}

/** The declared type of `TextScope`, on both platforms. */
export type TextScopeComponent = Base<TextScopeProps>

/**
 * The type a phone's text takes from the scopes around it, resolved against the theme, the line height
 * from its own size (`style`, else the scope's): put under its own style. Nothing on the web, whose text
 * inherits it by CSS.
 */
export type UseTextScopeStyle = (style: unknown) => Record<string, unknown> | undefined

/** The most lines a phone's text shows, from the scopes around it. Nothing on the web, whose frame clips its text by CSS. */
export type UseTextScopeLines = () => number | undefined
