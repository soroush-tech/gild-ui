import type { ThemeSyntax } from '@gild-ui/core/syntax'

// The presets of `theme.syntax` the markdown packages export. The type is the core's
// (`@gild-ui/core/syntax`), declared once for the three markdown packages; it is re-exported here so
// each package's `CodeBlock` entry names it beside the presets. Merge one of them into your theme via
// `createTheme(darkTheme, { syntax: syntaxDark })`, or supply your own.
export type { ThemeSyntax }

const font = "'JetBrains Mono Variable', 'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace"

/** Matched to the JetBrains "Islands Dark" editor scheme. */
export const syntaxDark: ThemeSyntax = {
  base: '#BBBBBB', // ≈ Islands text #bcbec4
  keyword: '#CF8E6D', // = Islands keyword #cf8e6d
  string: '#6AAB73', // = Islands string #6aab73
  number: '#2AACB8', // = Islands number #2aacb8
  title: '#6BA9FA', // ≈ Islands function #56a8f5
  constant: '#C77DBB', // = Islands field/constant #c77dbb
  type: '#2AACB8', // ≈ Islands type #16baac
  comment: '#919191', // ≈ Islands comment #7a7e85
  tag: '#D5B778', // = Islands markup tag #d5b778
  font,
}

/** Matched to the JetBrains "Islands Light" editor scheme. */
export const syntaxLight: ThemeSyntax = {
  base: '#080808', // = Islands text #080808
  keyword: '#0033B3', // = Islands keyword #0033b3
  string: '#067D17', // = Islands string #067d17
  number: '#1750EB', // = Islands number #1750eb
  title: '#00627A', // = Islands function #00627a
  constant: '#871094', // = Islands field/constant #871094
  type: '#007E8A', // = Islands type #007e8a
  comment: '#8C8C8C', // = Islands comment #8c8c8c
  tag: '#008077', // = Islands markup tag #008077
  font,
}
