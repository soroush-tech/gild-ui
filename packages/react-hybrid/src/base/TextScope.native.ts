import { createContext, createElement, useContext } from 'react'
import { useTheme } from '../engine/styleEngine'
import { ColorScope } from './ColorScope'
import type {
  TextScopeComponent,
  TextScopeFont,
  TextScopeLayout,
  TextScopeProps,
  UseTextScopeLines,
  UseTextScopeStyle,
} from './TextScope.types'

// A phone's text inherits nothing from a view around it, only from a text around it: a frame that
// draws its content in a type of its own (an alert, a trail of crumbs) says it with a scope, which the
// outermost text of its content reads (`BaseText`), under its own style, as the web's text inherits its
// frame's CSS. The scopes nest: an inner one changes what it names, and keeps the rest.
const ScopeFont = createContext<TextScopeFont & TextScopeLayout>({})

/**
 * The theme's scales a text reads. A phone's theme holds its lengths in points; the type is the web's,
 * whose sizes may be CSS lengths. A letter spacing in em is its text.
 */
interface PhoneScales {
  fontSizes: Record<number, number | string>
  lineHeights: Record<string, number>
  fonts: Record<string, string>
  fontWeights: Record<string, number>
  letterSpacings: Record<string, number | string>
}

// The size an em stands for in a text with no size of its own or of its scope: 16 points, `1rem`, as the
// binding reads one.
const EM_BASE = 16

/** The scale of the theme each key of the type is read from (the line height aside). */
const SCALES = {
  fontSize: 'fontSizes',
  fontFamily: 'fonts',
  fontWeight: 'fontWeights',
  letterSpacing: 'letterSpacings',
} as const

/**
 * The colour and the type its texts take, unless they have their own: a context the outermost text of
 * its content reads. With no `color`, the colour of the scope around it stays; so does each key of the
 * type it does not name.
 */
export const TextScope: TextScopeComponent = ({ color, children, ...font }: TextScopeProps) => {
  const around = useContext(ScopeFont)
  const named = Object.fromEntries(Object.entries(font).filter(([, token]) => token !== undefined))
  return createElement(
    ColorScope,
    { color },
    createElement(ScopeFont.Provider, { value: { ...around, ...named } }, children)
  )
}

/** The last `fontSize` of a phone's style: an object, or a list of them at any depth. */
const sizeOf = (style: unknown): number | undefined => {
  if (Array.isArray(style))
    return style.reduce<number | undefined>((size, entry) => sizeOf(entry) ?? size, undefined)
  const size: unknown = (Object(style) as { fontSize?: unknown }).fontSize
  return typeof size === 'number' ? size : undefined
}

/**
 * The type of the scopes around a text, in points: its size, family, weight and spacing from the theme,
 * its line height a ratio and a letter spacing in em a share of the text's own size (`style`), else of the
 * scope's, and its alignment.
 */
export const useTextScopeStyle: UseTextScopeStyle = (style) => {
  const { lineHeight, textAlign, lines: _lines, ...font } = useContext(ScopeFont)
  const theme: PhoneScales = useTheme()
  const resolved: Record<string, unknown> = Object.fromEntries(
    Object.entries(font).map(([key, token]) => [
      key,
      (theme[SCALES[key as keyof typeof SCALES]] as Record<string, unknown>)[token],
    ])
  )
  const size = sizeOf(style) ?? (resolved.fontSize as number | undefined)
  if (lineHeight !== undefined && size !== undefined)
    resolved.lineHeight = theme.lineHeights[lineHeight] * size
  if (typeof resolved.letterSpacing === 'string')
    resolved.letterSpacing = Number.parseFloat(resolved.letterSpacing) * (size ?? EM_BASE)
  if (textAlign !== undefined) resolved.textAlign = textAlign
  return resolved
}

/** The most lines a text shows, from the scopes around it: the innermost that names them. */
export const useTextScopeLines: UseTextScopeLines = () => useContext(ScopeFont).lines
