// `theme.syntax`, the tokens of a code block's highlighting, declared once for the three markdown
// packages (`@gild-ui/react-markdown`, `@gild-ui/react-native-markdown`, `@gild-ui/vue-markdown`).
// Each of them imports this entry from the file every one of its entries loads, so an app that
// imports any of them has `theme.syntax` typed, and one that imports none has no `syntax` key: no
// other entry of the core imports this one. One declaration, so an app with two of these packages in
// one program reads the same interface from both. The presets (`syntaxDark`, `syntaxLight`) are data
// of the markdown packages; only the type is here.

/**
 * Syntax-highlighting tokens for `CodeBlock` - mapped onto highlight.js token classes. Not one of the
 * core's own scales: a markdown package adds it to the theme. Merge one of the presets of the markdown
 * package into your theme via `createTheme(darkTheme, { syntax: syntaxDark })`, or supply your own.
 */
export interface ThemeSyntax {
  /** Default code text - plain identifiers, operators, punctuation. */
  base: string
  /** Keywords, built-ins, types, literals, selector tags. */
  keyword: string
  /** Strings, template literals, regular expressions. */
  string: string
  /** Numbers, symbols, links. */
  number: string
  /** Function / class titles, section headings, attributes. */
  title: string
  /** Fields, constants, and property keys. */
  constant: string
  /** Type and class names. */
  type: string
  /** Comments and quotes - rendered dimmed and italic. */
  comment: string
  /** Markup tags/names, meta, variables, deletions. */
  tag: string
  /**
   * Font family for the code surface - independent of `theme.fonts.mono`. On a phone it is not used:
   * code is set in the platform's monospace font.
   */
  font: string
}

declare module '../internal' {
  interface ThemeShape {
    /**
     * Syntax-highlighting tokens for `CodeBlock` - see `syntaxDark`/`syntaxLight` of the markdown
     * packages. Optional only so the base theme still satisfies `ThemeShape`; `CodeBlock` requires it
     * in practice (no fallback).
     */
    syntax?: ThemeSyntax
  }
}
